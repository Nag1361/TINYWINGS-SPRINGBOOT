package com.tiny_wings.auth;

import com.tiny_wings.auth.AuthService.AuthResult;
import com.tiny_wings.auth.dto.AuthResponse;
import com.tiny_wings.auth.dto.ChangePasswordRequest;
import com.tiny_wings.auth.dto.LoginRequest;
import com.tiny_wings.auth.dto.RegisterRequest;
import com.tiny_wings.auth.dto.UserSummaryDto;
import com.tiny_wings.common.exception.ForbiddenOperationException;
import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.config.CorsConfig;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.Arrays;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthRateLimiter authRateLimiter;
    private final RefreshCookieHelper refreshCookieHelper;
    private final CorsConfig corsConfig;

    public AuthController(
            AuthService authService,
            AuthRateLimiter authRateLimiter,
            RefreshCookieHelper refreshCookieHelper,
            CorsConfig corsConfig) {
        this.authService = authService;
        this.authRateLimiter = authRateLimiter;
        this.refreshCookieHelper = refreshCookieHelper;
        this.corsConfig = corsConfig;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse response) {
        authRateLimiter.checkRegisterAllowed(httpRequest);
        AuthResult result = authService.register(request);
        refreshCookieHelper.setRefreshCookie(response, result.rawRefreshToken());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Account created successfully", result.response()));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse response) {
        authRateLimiter.checkLoginAllowed(request.email(), httpRequest);
        AuthResult result = authService.login(request);
        refreshCookieHelper.setRefreshCookie(response, result.rawRefreshToken());
        return ResponseEntity.ok(ApiResponse.ok("Signed in successfully", result.response()));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            HttpServletRequest request,
            HttpServletResponse response) {
        verifyRequestOrigin(request);
        String rawRefreshToken = extractRefreshCookie(request);
        AuthResult result = authService.refresh(rawRefreshToken);
        refreshCookieHelper.setRefreshCookie(response, result.rawRefreshToken());
        return ResponseEntity.ok(ApiResponse.ok("Session refreshed", result.response()));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            HttpServletRequest request,
            HttpServletResponse response) {
        verifyRequestOrigin(request);
        String rawRefreshToken = extractRefreshCookie(request);
        authService.logout(rawRefreshToken);
        refreshCookieHelper.clearRefreshCookie(response);
        return ResponseEntity.ok(ApiResponse.ok("Signed out successfully", null));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserSummaryDto>> me() {
        return ResponseEntity.ok(ApiResponse.ok(authService.getCurrentUser()));
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            HttpServletResponse response) {
        authService.changePassword(request);
        refreshCookieHelper.clearRefreshCookie(response);
        return ResponseEntity.ok(ApiResponse.ok("Password updated. Please sign in again.", null));
    }

    private String extractRefreshCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return null;
        }
        return Arrays.stream(cookies)
                .filter(c -> RefreshCookieHelper.REFRESH_COOKIE_NAME.equals(c.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }

    private void verifyRequestOrigin(HttpServletRequest request) {
        String origin = request.getHeader(HttpHeaders.ORIGIN);
        if (origin != null && !origin.isBlank()) {
            if (!corsConfig.getAllowedOrigins().contains(origin.trim())) {
                throw new ForbiddenOperationException("Untrusted request origin");
            }
            return;
        }
        String referer = request.getHeader(HttpHeaders.REFERER);
        if (referer != null && !referer.isBlank()) {
            try {
                URI uri = URI.create(referer.trim());
                String refererOrigin = uri.getScheme() + "://" + uri.getAuthority();
                if (!corsConfig.getAllowedOrigins().contains(refererOrigin)) {
                    throw new ForbiddenOperationException("Untrusted request referer");
                }
            } catch (IllegalArgumentException ex) {
                throw new ForbiddenOperationException("Invalid referer header");
            }
        }
    }
}
