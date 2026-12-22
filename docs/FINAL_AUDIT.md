# Tiny Wings 2.0 — Final Engineering Audit

Last Updated: 2026-12-07

This audit reflects direct inspection of the backend (`backend/tiny-wings-api`), frontend (`frontend`), database migrations (`V1`–`V11`), Docker/environment files, and workspace toolchain.

## Severity Classification
- **P0**: Critical security or application-breaking issue
- **P1**: Major functional, security, or deployment readiness issue
- **P2**: Performance, maintainability, or usability issue
- **P3**: Minor improvement or cleanup

---

## Findings & Remediation Status

### P0 — Critical Issues
- **None found** in the audited codebase. All baby, health, memory, report, notification, settings, and AI endpoints enforce JWT authentication and parent ownership scoping; passwords use BCrypt; refresh tokens are SHA-256 hashed in DB with rotation and reuse revocation; uploaded images are stored outside static web roots; no hardcoded credentials were found.

### P1 — Major Issues
1. **Orphaned memory image files when deleting a baby profile (`BabyService.deleteBaby`) — FIXED & VERIFIED**
   - **Finding**: `BabyService.deleteBaby` removed only the baby's own `photoKey`, while DB `ON DELETE CASCADE` deleted child `memories` rows and left memory photographs orphaned on disk.
   - **Fix**: Collect child memory `photoKey` values, clear the persistence context before `deleteById(babyId)` + flush, and purge all stored files via `StorageService.delete` (`BabyControllerIntegrationTest` verified).
2. **Swagger / OpenAPI `/v3/api-docs` left enabled in production profile (`application-prod.properties`) — FIXED & VERIFIED**
   - **Finding**: `application-prod.properties` disabled `springdoc.swagger-ui.enabled` (`false`) but left `springdoc.api-docs.enabled` on.
   - **Fix**: Set `springdoc.api-docs.enabled=${API_DOCS_ENABLED:false}`, disabled error message/stacktrace exposure in `application-prod.properties`, and added HTTP security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`) in `SecurityConfig` (`AuthControllerIntegrationTest` verified).
3. **Missing rate limiting on `/api/v1/auth/login` and `/api/v1/auth/register` — FIXED & VERIFIED**
   - **Finding**: AI chat had sliding-window rate limiting, while public auth endpoints lacked brute-force throttling.
   - **Fix**: Added configurable `AuthRateLimiter` returning `429 Too Many Requests` (`AuthControllerIntegrationTest` verified login throttling after 10 failed attempts).
4. **Hardcoded `SameSite=Lax` on refresh cookie (`AuthController`, `SettingsController`) — FIXED & VERIFIED**
   - **Finding**: Cross-origin deployments require configurable `SameSite` policy without duplicating cookie builder logic.
   - **Fix**: Extracted shared `RefreshCookieHelper` with configurable `app.cookie.same-site=${COOKIE_SAME_SITE:Lax}` (enforcing `COOKIE_SECURE=true` if `SameSite=None`).
5. **Dockerfile non-root `/app/uploads` permissions & missing `.dockerignore` — FIXED (container build blocked)**
   - **Finding**: `Dockerfile` switched to `USER tinywings` without creating `/app/uploads` owned by `tinywings`, and `.dockerignore` was missing.
   - **Fix**: Created `/app/uploads` owned by `tinywings`, added `HEALTHCHECK` in `Dockerfile`, and added `backend/tiny-wings-api/.dockerignore` (`docker build` not executed because Docker is unavailable locally).
6. **Stale AI environment variables in `backend/tiny-wings-api/.env.example` — FIXED**
   - **Finding**: File still listed `AI_PROVIDER_API_KEY`, `https://api.openai.com/v1`, and `gpt-4o-mini` instead of `AI_PROVIDER=gemini`, `AI_API_KEY`, `AI_MODEL`, `AI_PROVIDER_BASE_URL`.
   - **Fix**: Aligned `backend/tiny-wings-api/.env.example` with `application.properties` and root `.env.example`.
7. **Live MySQL 8 integration & Docker build unexecuted in local workspace — BLOCKED (Environment)**
   - **Finding**: Port `3306` is listening on `localhost`, but `.env` / DB credentials are absent, `mysql` CLI is not installed on `PATH`, and `docker` CLI is unavailable.
   - **Action**: Documented exact MySQL/Docker verification commands and marked `BLOCKED` honestly in `docs/RELEASE_CHECKLIST.md`.

### P2 — Performance, Maintainability & UX Issues
1. **Large single-chunk frontend production bundle (~1.02 MB JS) — FIXED & VERIFIED**
   - **Finding**: `App.jsx` statically imported all 17 page modules (including Recharts pages).
   - **Fix**: Added route-level `React.lazy` + `<Suspense>` in `frontend/src/App.jsx`, cutting main entry bundle from `1,019.79 kB` (`279.64 kB` gzip) to `360.20 kB` (`115.54 kB` gzip) with lazy route & chart chunks (`vite build` verified with zero chunk warnings).
2. **`ReportService` unbounded growth load & omitted Activities in comprehensive CSV — FIXED & VERIFIED**
   - **Finding**: `buildGrowthReport` fetched all growth rows solely to compute summary deltas, and `exportCsv` (`comprehensive`) omitted daily activities.
   - **Fix**: Switched to bounded `countByBabyId` + `PageRequest.of(0, 12)` + earliest-date projection in `ReportService`, and included Activity rows in comprehensive CSV exports (`ReportControllerIntegrationTest` verified).
3. **Print view included sidebar & topbar navigation (`AppShell.jsx`) — FIXED**
   - **Finding**: `index.css` defined `@media print { .no-print { display: none !important; } }`, but `AppShell.jsx` sidebar/header lacked `no-print`.
   - **Fix**: Added `no-print` class to desktop sidebar, sticky header, and mobile navigation drawer in `AppShell.jsx`.
4. **Profile/Settings discoverability (`ParentProfilePage.jsx`) — FIXED & VERIFIED**
   - **Fix**: Added a direct card link from `ParentProfilePage` to `/settings` for preferences, JSON export, and account deletion.

### P3 — Minor Cleanup & Portfolio Readiness
1. **Unused Vite template files (`App.css`, `assets/hero.png`, `react.svg`, `vite.svg`) — REMOVED**
2. **Missing SPA rewrite config (`frontend/vercel.json`) and GitHub Actions CI (`.github/workflows/ci.yml`) — ADDED**
3. **Portfolio & release docs (`DEPLOYMENT.md`, `RELEASE_CHECKLIST.md`, `PROJECT_OVERVIEW.md`, Mermaid diagrams in `ARCHITECTURE.md` / `DATABASE_SCHEMA.md`) — ADDED**
