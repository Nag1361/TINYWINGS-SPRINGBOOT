package com.tiny_wings.auth;

import com.tiny_wings.auth.dto.AuthResponse;
import com.tiny_wings.auth.dto.ChangePasswordRequest;
import com.tiny_wings.auth.dto.LoginRequest;
import com.tiny_wings.auth.dto.RegisterRequest;
import com.tiny_wings.auth.dto.UserSummaryDto;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ConflictException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentRepository;
import com.tiny_wings.security.AuthenticatedUser;
import com.tiny_wings.security.JwtService;
import com.tiny_wings.security.SecurityUtils;
import com.tiny_wings.user.User;
import com.tiny_wings.user.UserRepository;
import com.tiny_wings.user.UserRole;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final ParentRepository parentRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final long refreshExpirationMs;

    public AuthService(
            UserRepository userRepository,
            ParentRepository parentRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            @Value("${app.jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs
    ) {
        this.userRepository = userRepository;
        this.parentRepository = parentRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public record AuthResult(AuthResponse response, String rawRefreshToken) {}

    @Transactional
    public AuthResult register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(UserRole.PARENT);
        user.setEnabled(true);
        User savedUser = userRepository.save(user);

        Parent parent = new Parent();
        parent.setUser(savedUser);
        parent.setFullName(request.fullName().trim());
        parent.setRelationshipToChild(trimToNull(request.relationshipToChild()));
        Parent savedParent = parentRepository.save(parent);

        AuthenticatedUser principal = toAuthenticatedUser(savedUser, savedParent);
        return issueTokens(principal, savedUser, savedParent);
    }

    @Transactional
    public AuthResult login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        AuthenticatedUser principal = (AuthenticatedUser) authentication.getPrincipal();
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Parent parent = resolveOptionalParent(user);

        return issueTokens(principal, user, parent);
    }

    @Transactional
    public AuthResult refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new BadCredentialsException("Refresh token missing");
        }

        String tokenHash = sha256Hex(rawRefreshToken);
        RefreshToken existing = refreshTokenRepository.findByTokenHashWithUser(tokenHash)
                .orElseThrow(() -> new BadCredentialsException("Invalid refresh token"));

        if (existing.isRevoked()) {
            // Reuse detected: revoke all active sessions for this user
            refreshTokenRepository.revokeAllByUserId(existing.getUser().getId());
            throw new BadCredentialsException("Refresh token has been revoked");
        }

        if (existing.getExpiresAt().isBefore(Instant.now()) || !existing.getUser().isEnabled()) {
            existing.setRevoked(true);
            refreshTokenRepository.save(existing);
            throw new BadCredentialsException("Refresh token expired");
        }

        existing.setRevoked(true);
        refreshTokenRepository.save(existing);

        User user = existing.getUser();
        Parent parent = resolveOptionalParent(user);

        AuthenticatedUser principal = toAuthenticatedUser(user, parent);
        return issueTokens(principal, user, parent);
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        String tokenHash = sha256Hex(rawRefreshToken);
        refreshTokenRepository.findByTokenHashWithUser(tokenHash).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    @Transactional(readOnly = true)
    public UserSummaryDto getCurrentUser() {
        Long userId = SecurityUtils.currentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Parent parent = resolveOptionalParent(user);
        return toUserSummary(user, parent);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        Long userId = SecurityUtils.currentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must differ from current password");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        refreshTokenRepository.revokeAllByUserId(userId);
    }

    private AuthResult issueTokens(AuthenticatedUser principal, User user, Parent parent) {
        String accessToken = jwtService.generateAccessToken(principal);
        String rawRefreshToken = generateRandomToken();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(sha256Hex(rawRefreshToken));
        refreshToken.setExpiresAt(Instant.now().plusMillis(refreshExpirationMs));
        refreshToken.setRevoked(false);
        refreshTokenRepository.save(refreshToken);

        AuthResponse response = new AuthResponse(
                accessToken,
                "Bearer",
                jwtService.getExpirationSeconds(),
                toUserSummary(user, parent)
        );
        return new AuthResult(response, rawRefreshToken);
    }

    private Parent resolveOptionalParent(User user) {
        Parent parent = parentRepository.findByUserId(user.getId()).orElse(null);
        if (parent == null && user.getRole() == UserRole.PARENT) {
            throw new ResourceNotFoundException("Parent profile not found");
        }
        return parent;
    }

    private AuthenticatedUser toAuthenticatedUser(User user, Parent parent) {
        return new AuthenticatedUser(
                user.getId(),
                parent != null ? parent.getId() : null,
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                user.isEnabled()
        );
    }

    private UserSummaryDto toUserSummary(User user, Parent parent) {
        return new UserSummaryDto(
                user.getId(),
                parent != null ? parent.getId() : null,
                user.getEmail(),
                parent != null ? parent.getFullName() : "Platform Administrator",
                user.getRole().name(),
                parent != null ? parent.getPreferredUnits() : "METRIC",
                parent != null ? parent.getTimezone() : "UTC",
                parent != null && parent.isAiConsentGiven()
        );
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String generateRandomToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256Hex(String value) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
