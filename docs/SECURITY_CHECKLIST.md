# Tiny Wings 2.0 — Security Checklist

- [x] **JWT & Refresh Tokens**: Short-lived access JWT (`15m`) kept in React memory; rotating `HttpOnly` refresh cookie backed by SHA-256 hashed tokens in `refresh_tokens` with reuse revocation.
- [x] **Cookie & CSRF Defense**: `COOKIE_SECURE=true` and `SameSite=Lax` in `prod`; `AuthController.verifyRequestOrigin()` validates `Origin`/`Referer` headers against `CORS_ALLOWED_ORIGINS` on `/refresh` and `/logout`.
- [x] **CORS Allowlist**: Explicit environment-driven allowlist (`app.cors.allowed-origins`), credentials enabled, no wildcards.
- [x] **RBAC & Ownership**: `/api/v1/admin/**` requires `ROLE_ADMIN`; `/api/v1/store/**` requires `ROLE_PARENT`; `SecurityUtils.currentParentId()` denies parent-less admins (`403`); public `/register` always assigns `PARENT`.
- [x] **HTTP Security Headers**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Strict-Transport-Security` (HSTS on HTTPS).
- [x] **Error Sanitization**: `GlobalExceptionHandler` returns structured `ApiResponse` messages without stack traces; `prod` sets `server.error.include-message=never` and `server.error.include-stacktrace=never`.
- [x] **Rate Limiting**: In-memory sliding-window limiters on `/api/v1/auth/login`, `/api/v1/auth/register`, and `/api/v1/ai/conversations/{id}/messages`.
- [x] **File Upload Safety**: `LocalStorageService` checks size (`<= 5 MB`), subfolder allowlist (`babies`, `memories`), MIME + extension allowlist (`jpg`, `png`, `webp`), magic bytes, image dimensions, UUID filenames, and path normalization.
- [x] **External URL Safety**: `ExternalUrlValidator` requires HTTPS and allowlisted retailer domains on catalog links.
- [x] **AI Safety & Privacy**: Server-only `AI_API_KEY`; explicit parental consent required before optional non-identifying age-stage/growth/vaccine summary context; unsafe infant sleep products excluded; medical safety instructions enforced; sanitized logs (`correlationId` + `errorCategory` only).
- [x] **Swagger & Management Endpoints**: `springdoc.swagger-ui.enabled=false` and `springdoc.api-docs.enabled=false` by default in `prod`; `/api/v1/health` returns only `status` and `service`.
- [x] **`.env.example` Sanitized**: Replaced non-placeholder `DB_PASSWORD` in `backend/tiny-wings-api/.env.example` with `CHANGE_ME_STRONG_DB_PASSWORD`.

## Action Required Before Public Launch
- **Rotate Secrets**: Rotate any DB password or JWT secret previously present in local copies or archives; stop using MySQL `root` for application runtime.
- **Legal / Privacy Review**: Conduct formal legal/privacy review (e.g., applicable children's privacy/healthcare data obligations in your target jurisdiction) prior to public launch. Automated engineering checks do not constitute legal compliance.
- **Single-Node Rate Limiter Note**: In-memory rate limiters apply per JVM instance; add distributed rate limiting only if scaling horizontally.
