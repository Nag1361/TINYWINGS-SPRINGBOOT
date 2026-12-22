package com.tiny_wings.auth;

import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

@Component
public class RefreshCookieHelper {

    public static final String REFRESH_COOKIE_NAME = "tw_refresh_token";

    private final boolean cookieSecure;
    private final String sameSite;
    private final long refreshExpirationMs;

    public RefreshCookieHelper(
            @Value("${app.cookie.secure:false}") boolean cookieSecure,
            @Value("${app.cookie.same-site:Lax}") String sameSite,
            @Value("${app.jwt.refresh-expiration-ms:604800000}") long refreshExpirationMs
    ) {
        String resolvedSameSite = (sameSite == null || sameSite.isBlank()) ? "Lax" : sameSite.trim();
        if ("None".equalsIgnoreCase(resolvedSameSite) && !cookieSecure) {
            throw new IllegalStateException("app.cookie.same-site=None requires app.cookie.secure=true");
        }
        this.cookieSecure = cookieSecure;
        this.sameSite = resolvedSameSite;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public void setRefreshCookie(HttpServletResponse response, String token) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE_NAME, token)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(sameSite)
                .path("/api/v1/auth")
                .maxAge(Duration.ofMillis(refreshExpirationMs))
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    public void clearRefreshCookie(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(sameSite)
                .path("/api/v1/auth")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
