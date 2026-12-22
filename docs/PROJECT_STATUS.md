# Tiny Wings — Project Status

Last Updated: 2026-12-21

## Current Phase
- **Phase 10 — Wings Store & Admin Catalog Integrated & Verified** (All 26 files integrated cleanly, verified with `compare-current.mjs`, `Test-Path`, backend `mvnw clean verify`, and frontend `npm ci`, `lint`, `test`, `build`. Not deployed yet.)

## Phase Checklist
- [x] Phase 0 — Foundation repair (`pom.xml` Spring Boot `3.5.9`, Tailwind v4, MySQL/Flyway config, env templates, Docker, Surefire `-Duser.timezone=UTC` + ByteBuddy javaagent)
- [x] Phase 1 — Authentication & Parent Profile (`users`, `parents`, `refresh_tokens`, JWT + HttpOnly cookie, React auth pages & Vitest suite)
- [x] Phase 2 — Baby Management (`babies`, CRUD, ownership validation, private photo upload/serving, `BabyContext`, switcher, onboarding)
- [x] Phase 3 — Growth Tracking & Personalized Dashboard (`growth_records`, `V3__create_growth_records.sql`, CRUD + filtering + deltas, `/api/v1/dashboard/{babyId}`, Recharts charts)
- [x] Phase 4 — Core Healthcare Modules (Vaccinations, Milestones, Daily Activities, Health Records, Doctor Appointments + Dashboard aggregation)
- [x] Phase 5 — Advanced Features (Memories & private gallery, Notifications & reminders, Reports & CSV export, Wings AI assistant, Account settings & JSON export/deletion)
- [x] Phase 6 — Final Engineering Audit, Optimization & Deployment Readiness (`FINAL_AUDIT.md`, `RELEASE_CHECKLIST.md`, `DEPLOYMENT.md`, `PROJECT_OVERVIEW.md`, CI workflow, security hardening)
- [x] Phase 7A — Holding-Space-Inspired UI/UX Transformation
- [x] Phase 7B — Wings Comfort Display Settings
- [x] Phase 8 — Wings Play (Child-Safe Kids Learning Sanctuary & 8 playable games; isolated from shopping navigation)
- [x] Phase 9 — Admin Foundation (`ADMIN` role isolation, `AdminBootstrapRunner`, `admin_audit_logs`, `/admin`, `/admin/audit-logs`)
- [x] Phase 10 — Wings Store & Admin Catalog:
  - [x] 9 new files integrated (`AdminCatalogController.java`, `V13__starter_directory.sql`, `StoreIntegrationTest.java`, `frontend/configure-proxy.mjs`, `AdminCatalogPage.jsx`, `StorePage.jsx`, `store.css`, `store.js`, `store.test.jsx`)
  - [x] 17 base files updated (backed up to local scratch before integration)
  - [x] Parent store routes (`/store`, `/store/wishlist`, `/store/product/:slug`) with search, category/retailer filtering, product details, wishlist, and HTTPS external retailer checkout (Amazon India unpublished draft, Myntra, FirstCry, Apollo Pharmacy; no fabricated prices/stock/payments)
  - [x] Admin catalog management route (`/admin/catalog`) with create/edit/publish/unpublish workflow and audit logging
  - [x] Flyway `V13__starter_directory.sql` added without modifying `V1`–`V12`

## Verified Test & Build Results (Latest Run — 2026-12-21)
- **Physical Integration Check**:
  - `compare-current.mjs`: all 26 files report `ALREADY MATCHES` (only `CHECK MIGRATION V13__starter_directory.sql` reminder, expected because `V13` is new).
  - PowerShell `Test-Path`: `True` for all 9 new Phase 10 files.
- **Backend (`$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"`, `.\mvnw.cmd clean verify` — H2 `test` profile + Flyway `V1`–`V13` + Hibernate `validate`)**:
  - **24/24 passed**, 0 failures, 0 errors, 0 skipped across 17 test classes including `StoreIntegrationTest` (`BUILD SUCCESS`, JAR repackaged).
- **Frontend (`cd frontend && npm ci && npm run lint && npm test && npm run build`)**:
  - `npm ci`: added 191 packages, **0 vulnerabilities** (note: `npm warn EBADENGINE` for `vitest@5.1.2` on Node `v25.4.0`).
  - `oxlint`: **0 warnings, 0 errors** across 89 files (104 rules).
  - `vitest run`: **18/18 test files passed (34/34 tests)**, 0 failures, 0 skipped (including `store.test.jsx` `3/3`).
  - `vite build`: succeeded in `3.32s` (`StorePage` `7.12 kB`, `AdminCatalogPage` `5.69 kB`, `index` `399.75 kB`, CSS cleanly chunked).

## Remaining Deployment Blockers
- **Local MySQL `V13` Verification**: `V13__starter_directory.sql` was verified against H2 `MODE=MySQL`; starting the backend once against local MySQL will apply `V13` cleanly on top of `V12`.
- **Secrets & Git Hygiene**: Per `START-HERE.md`, rotate any previously exposed local DB/JWT secrets, stop using MySQL `root` for app runtime, and verify no `.env`, private uploads, `target/`, `node_modules/`, or `dist/` enter Git before publishing.
- **Production Hosting Config**: Configure Railway MySQL TLS endpoint (`sslMode=VERIFY_IDENTITY`), Render private persistent disk at `/app/uploads` (or disable photo writes if ephemeral), production `CORS_ALLOWED_ORIGINS` / `COOKIE_SECURE=true`, and run `node frontend/configure-proxy.mjs https://YOUR-API-HOST` before deploying Vercel.
