# Tiny Wings 2.0 — Final Release Checklist

Last Updated: 2026-12-07

Status definitions:
- **VERIFIED**: Directly executed and observed passing in this workspace after final edits.
- **FAILED**: Executed and observed failing.
- **BLOCKED**: Cannot be executed in this environment due to missing credentials, CLI tools, or runtime services.
- **NOT APPLICABLE**: Not required for this deployment target.

---

## Verification Matrix

| Check | Status | Details & Evidence |
| --- | --- | --- |
| Backend compilation & JAR packaging | **VERIFIED** | `.\mvnw.cmd clean verify` compiled 142 main sources + 15 test sources and packaged `tiny-wings-api-0.0.1-SNAPSHOT.jar` (`BUILD SUCCESS`). |
| Backend automated integration tests | **VERIFIED** | **21/21 passed**, 0 failures, 0 errors, 0 skipped across 15 integration test classes under profile `test` (H2 `MODE=MySQL`, Flyway `V1`–`V11`, Hibernate `ddl-auto=validate`). |
| Frontend lint (`oxlint`) | **VERIFIED** | `npm run lint`: **0 warnings, 0 errors** across 60 files (104 rules). |
| Frontend automated UI tests (`vitest`) | **VERIFIED** | `npm test`: **13/13 test files passed, 20/20 tests passed** (mocked Axios `api` client). |
| Frontend production build (`vite build`) | **VERIFIED** | Succeeded in `2.19s` with route-level code splitting: main JS `360.20 kB` (`115.54 kB` gzip), CSS `33.14 kB` (`6.64 kB` gzip), zero chunk warnings. |
| Authentication & security hardening | **VERIFIED** | BCrypt password hashing, in-memory JWT, rotating `HttpOnly` refresh cookie with reuse revocation, `Origin`/`Referer` check, `AuthRateLimiter` (`429`), security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`), Swagger/API docs disabled in `prod`. |
| Parent ownership & IDOR isolation | **VERIFIED** | Verified across two independent parent accounts and mismatched baby/resource IDs for Profile, Babies, Growth, Vaccinations, Milestones, Activities, Health Records, Appointments, Memories, Private Images, Notifications, Reports, AI Conversations, and Account Settings/Exports. |
| File upload security & cleanup | **VERIFIED** | Extension, MIME, magic-byte, image-dimension, configurable size limit (`5 MB`), and path-traversal checks verified; `BabyService.deleteBaby` and `SettingsService.deleteAccount` purge stored image files. |
| Wings AI assistant behavior (disabled & mocked) | **VERIFIED** | `AiDisabledIntegrationTest` confirms `configured: false` and `503` when unconfigured; `AiControllerIntegrationTest` (`@MockitoBean AiProvider`) confirms consent gating, zero PII in prompts, urgent flags, timeouts, and `429` rate limit. |
| Live MySQL 8 connectivity & migrations | **BLOCKED** | **Problem**: Local MySQL 8 is listening on port `3306`, but `.env` DB credentials are unavailable and `mysql` CLI is absent on `PATH`. **Action**: Create `.env` from `.env.example` with local MySQL 8 credentials and run `.\mvnw.cmd spring-boot:run`. **Impact**: H2 `MODE=MySQL` validated schema DDL, but live MySQL 8 execution remains required before local DB demo or production deployment. |
| Live interactive browser E2E against MySQL backend | **BLOCKED** | **Problem**: Live MySQL-backed server and browser E2E runner were not executed in this workspace without DB credentials. **Action**: Start MySQL + backend (`.\mvnw.cmd spring-boot:run`) and frontend (`npm run dev`), then walk through User Journeys 1–7 in a browser. **Impact**: Required before signing off on live visual/runtime sign-off. |
| Docker container build & Compose smoke test | **BLOCKED** | **Problem**: `docker` CLI is not installed in the current host environment. **Action**: On a host with Docker installed, run `docker compose up --build` (with `.env` configured) and probe `http://localhost:8080/api/v1/health`. **Impact**: Container runtime image build has not yet been executed locally. |
| Live external AI provider (Gemini REST API) | **BLOCKED** | **Problem**: `AI_ENABLED=false`, `AI_API_KEY` and `AI_MODEL` are intentionally unset; no real API key provided for live verification. **Action**: Supply `AI_ENABLED=true`, valid `AI_API_KEY`, and verified `AI_MODEL` in runtime environment to enable live calls. **Impact**: App functions normally with AI cleanly disabled; live external LLM latency/response remains unverified until keyed. |
| Production persistent private media storage | **BLOCKED** | **Problem**: Default `LocalStorageService` writes to container/local filesystem (`/app/uploads`), which is ephemeral across platform redeployments unless mounted to persistent disk or swapped with S3/object storage. **Action**: Attach a persistent Render disk at `/app/uploads` or implement an external object-storage `StorageService` bean before public launch. **Impact**: Uploads on ephemeral containers would be lost on redeploy without persistent storage. |
| Remote GitHub Actions CI run | **BLOCKED** | **Problem**: `.github/workflows/ci.yml` was authored locally; code has not been pushed to GitHub so the remote workflow has not executed yet. **Action**: Push repository and verify GitHub Actions run passes. **Impact**: CI automation pending first push. |
| Public hosting provisioning (Vercel/Render/Railway) | **NOT APPLICABLE** | Deferred — requires explicit user authorization and cloud credentials. |
