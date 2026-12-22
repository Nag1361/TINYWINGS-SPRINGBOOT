package com.tiny_wings.admin;

import com.tiny_wings.user.User;
import com.tiny_wings.user.UserRepository;
import com.tiny_wings.user.UserRole;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Disabled-by-default explicit admin provisioning hook.
 * Never ships or activates default hardcoded credentials; requires explicit env vars.
 */
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final boolean enabled;
    private final String email;
    private final String rawPassword;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminBootstrapRunner(
            @Value("${app.admin.bootstrap.enabled:false}") boolean enabled,
            @Value("${app.admin.bootstrap.email:}") String email,
            @Value("${app.admin.bootstrap.password:}") String rawPassword,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.enabled = enabled;
        this.email = email;
        this.rawPassword = rawPassword;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!enabled) {
            return;
        }
        if (email == null || email.isBlank() || rawPassword == null || rawPassword.length() < 12) {
            log.warn("Admin bootstrap enabled but valid ADMIN_BOOTSTRAP_EMAIL / 12+ char ADMIN_BOOTSTRAP_PASSWORD not supplied; skipping.");
            return;
        }

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            return;
        }

        User admin = new User();
        admin.setEmail(normalizedEmail);
        admin.setPasswordHash(passwordEncoder.encode(rawPassword));
        admin.setRole(UserRole.ADMIN);
        admin.setEnabled(true);
        userRepository.save(admin);
        log.info("Provisioned initial ADMIN account for configured email.");
    }
}
