# Tiny Wings — Test Report (Through Phase 7)

Last Updated: 2026-12-08

## 1. Backend Automated Tests (`.\mvnw.cmd clean verify`)

- **Profile**: `test` (`H2 2.3` in `MODE=MySQL;DATABASE_TO_LOWER=TRUE`, Flyway `V1`–`V11`, Hibernate `ddl-auto=validate`)
- **Result**: **21/21 Passed**, 0 Failures, 0 Errors, 0 Skipped (`BUILD SUCCESS`, executable JAR packaged)

| Test Suite | Tests | Scope Verified |
| --- | --- | --- |
| `AuthControllerIntegrationTest` | 4 | Register, duplicate `409`, login, `/api/v1/health`, `/api/v1/auth/me`, `/api/v1/parents/profile`, refresh rotation & reuse detection, untrusted Origin `403`, password change session revocation, logout, validation `400`, unauthorized `401`, security headers, login `429` rate limit |
| `BabyControllerIntegrationTest` | 2 | Baby CRUD, age calculation, cross-parent IDOR isolation (`404`), PNG upload/download, spoofed magic-byte rejection (`400`), photo delete, memory photo file purge on baby deletion, validation |
| `GrowthAndDashboardIntegrationTest` | 2 | Growth CRUD, date-range filtering, summary deltas, `/api/v1/dashboard/{babyId}` (growth + all Phase 4 summaries), cross-parent IDOR isolation, DOB/range validation |
| `VaccinationControllerIntegrationTest` | 2 | Vaccination CRUD, overdue derivation from scheduled date, `PATCH /status` transitions, summary counts, search/status filtering, mismatched babyId & cross-parent isolation |
| `MilestoneControllerIntegrationTest` | 1 | Milestone CRUD, category & status filtering, `PATCH /status` to `ACHIEVED`, category progress summary, mismatched babyId & cross-parent isolation |
| `ActivityControllerIntegrationTest` | 1 | Activity CRUD, derived sleep duration, conditional validation (feeding unit, diaper type, negative/reversed time), 7-day summary, type filtering, cross-parent isolation |
| `HealthRecordControllerIntegrationTest` | 1 | Health record CRUD, category & search filtering, DOB validation, mismatched babyId & cross-parent isolation |
| `AppointmentControllerIntegrationTest` | 1 | Appointment CRUD, `/upcoming`, reschedule requiring new timestamp, status transitions, mismatched babyId & cross-parent isolation |
| `MemoryControllerIntegrationTest` | 1 | Memory CRUD, category filter & sort, private image upload/retrieval/deletion, invalid extension/path-traversal/spoofed magic-byte rejection (`400`), cross-parent isolation (`404`) |
| `NotificationControllerIntegrationTest` | 1 | Idempotent reminder generation from vaccinations/appointments/milestones, unread count, mark read/read-all, dismissal, preferences toggle & lead days, cross-parent isolation |
| `ReportControllerIntegrationTest` | 1 | Overview, growth, vaccinations, activities, milestones, comprehensive reports, date-range filtering, CSV export & formula-injection escaping (`'`-prefixing `=,+,-,@`), cross-parent isolation |
| `AiDisabledIntegrationTest` | 1 | Default `AI_ENABLED=false` status check (`configured: false`) and `503 Service Unavailable` response when unconfigured |
| `AiControllerIntegrationTest` | 1 | Configured mode with mocked `AiProvider`: consent gating, non-identifying age-stage prompt check (no baby name/PII), urgent symptom `urgentNotice` flag, provider timeout/failure `503`, rate limit `429`, validation `400`, cross-parent isolation |
| `SettingsControllerIntegrationTest` | 1 | Preferences GET/PUT, invalid timezone rejection (`400`), parent-scoped JSON data export (excluding other parents & `passwordHash`), account deletion requiring password + `"DELETE MY ACCOUNT"` confirmation, revocation of credentials & preservation of other accounts |
| `TinyWingsApiApplicationTests` | 1 | Full Spring Boot application context startup + Flyway (`V1`–`V11`) + JPA schema validation |

## 2. Frontend Automated Checks (`frontend/`)

- **Lint (`npm run lint` — `oxlint`)**: **0 warnings, 0 errors** across 62 files (104 rules).
- **Unit & UI Tests (`npm test` — `vitest run` + React Testing Library, mocked Axios `api` module)**: **14/14 files, 22/22 Passed**:
  - `src/test/auth.test.jsx` (4 tests)
  - `src/test/babies.test.jsx` (2 tests)
  - `src/test/growthAndDashboard.test.jsx` (2 tests)
  - `src/test/vaccinations.test.jsx` (1 test)
  - `src/test/milestones.test.jsx` (1 test)
  - `src/test/activities.test.jsx` (1 test)
  - `src/test/healthRecords.test.jsx` (1 test)
  - `src/test/appointments.test.jsx` (1 test)
  - `src/test/memories.test.jsx` (1 test)
  - `src/test/notifications.test.jsx` (1 test)
  - `src/test/reports.test.jsx` (2 tests)
  - `src/test/assistant.test.jsx` (2 tests)
  - `src/test/settings.test.jsx` (1 test)
  - `src/test/designSystemAndLanding.test.jsx` (2 tests)
- **Production Build (`npm run build` — `vite build`)**: Succeeded in `2.06s` with route-level + Motion + Recharts code splitting (`dist/index.html` 1.36 kB, CSS `48.02 kB`, main entry JS `300.96 kB` / gzip `92.57 kB`, `motion` chunk `119.39 kB`, Recharts `CartesianChart` `410.79 kB`, zero chunk warnings).

## 3. Environment Limitations & Unverified Areas

- **Host MySQL Execution**: Port `3306` is listening on `localhost`, and `.\mvnw.cmd spring-boot:run` currently fails with MySQL Error `1045 (Access denied for user 'tiny_wings_app'@'localhost')` until `'tiny_wings_app'@'localhost'` is created or `DB_USERNAME` in `.env` is updated. Automated backend tests verify H2 `MODE=MySQL` + Flyway `V1`–`V11`.
- **Live Browser E2E (Chrome DevTools)**: Blocked (`DevToolsActivePort` not found because Chrome remote debugging is not enabled on the host). Visual & interactive UI flows are covered across the 14 Vitest + React Testing Library suites; live browser visual inspection awaits enabling Chrome remote debugging or inspecting `http://localhost:5173` directly.
- **Docker Build & External AI Provider**: `docker` CLI is not installed locally; `AI_ENABLED=false` with `@MockitoBean AiProvider` verified.
