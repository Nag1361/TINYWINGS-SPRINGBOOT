package com.tiny_wings.auth;

import com.tiny_wings.common.exception.TooManyRequestsException;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AuthRateLimiter {

    private final int loginMaxPerMinute;
    private final int registerMaxPerMinute;
    private final Map<String, Deque<Instant>> buckets = new ConcurrentHashMap<>();

    public AuthRateLimiter(
            @Value("${app.auth.login-rate-limit-per-minute:10}") int loginMaxPerMinute,
            @Value("${app.auth.register-rate-limit-per-minute:20}") int registerMaxPerMinute
    ) {
        this.loginMaxPerMinute = Math.max(1, loginMaxPerMinute);
        this.registerMaxPerMinute = Math.max(1, registerMaxPerMinute);
    }

    public void checkLoginAllowed(String email, HttpServletRequest request) {
        String cleanEmail = email == null ? "unknown" : email.trim().toLowerCase(Locale.ROOT);
        String key = "login:" + extractClientIp(request) + ":" + cleanEmail;
        enforce(key, loginMaxPerMinute, "Too many sign-in attempts. Please wait a minute and try again.");
    }

    public void checkRegisterAllowed(HttpServletRequest request) {
        String key = "register:" + extractClientIp(request);
        enforce(key, registerMaxPerMinute, "Too many registration attempts. Please wait a minute and try again.");
    }

    public void clearAll() {
        buckets.clear();
    }

    private void enforce(String key, int limit, String errorMessage) {
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(60);
        Deque<Instant> timestamps = buckets.computeIfAbsent(key, ignored -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
                timestamps.removeFirst();
            }
            if (timestamps.size() >= limit) {
                throw new TooManyRequestsException(errorMessage);
            }
            timestamps.addLast(now);
        }
    }

    private String extractClientIp(HttpServletRequest request) {
        if (request == null) {
            return "unknown";
        }
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            int comma = forwarded.indexOf(',');
            return (comma > 0 ? forwarded.substring(0, comma) : forwarded).trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
