# Tiny Wings 2.0 — Technical Project Overview

## 1. Problem Solved
Parents often track baby measurements, vaccinations, medications, doctor appointments, milestones, daily routines, and early memories across fragmented paper cards, chat threads, and gallery folders. Tiny Wings 2.0 unifies those workflows in one private, responsive web platform where each record is strictly scoped to the authenticated parent and active baby profile.

## 2. Architectural Decisions
- **Modular Monolith (Spring Boot 3.5.9 / Java 21)**: Keeps related domain logic (`auth`, `baby`, `growth`, `vaccination`, `milestone`, `activity`, `health`, `appointment`, `memory`, `notification`, `report`, `ai`, `settings`, `dashboard`) cleanly separated in one deployable unit without premature microservice complexity.
- **Database Choice (MySQL 8 + Flyway)**: Well-suited for structured relational parent-to-baby-to-clinical-event hierarchies, decimal precision (`DECIMAL(5,2)` / `DECIMAL(6,2)`), compound indexing (`(baby_id, measurement_date)`, `(parent_id, dedup_key)`), and `ON DELETE CASCADE` integrity. `ddl-auto=validate` ensures JPA entities match SQL migrations strictly.
- **Authentication Design**: Short-lived access JWT kept only in React memory paired with a rotating, SHA-256 hashed `HttpOnly` refresh cookie (`/api/v1/auth`), reuse detection (revokes all user refresh tokens on replay), `Origin`/`Referer` verification on cookie endpoints, and per-IP/email sliding-window auth rate limiting.
- **Security & Privacy Controls**:
  - Every `/babies/{babyId}` and child resource query derives `parentId` from `SecurityContextHolder` (`SecurityUtils`), returning `404` on cross-parent IDOR attempts.
  - Uploaded portraits and memory photographs are validated by extension, MIME type, magic bytes, image dimensions, and normalized path checks, stored privately behind `StorageService`, and retrieved exclusively through authenticated API routes.
  - CSV exports sanitize spreadsheet formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`), account JSON exports exclude password hashes/tokens/internal file keys, and permanent account deletion requires password re-authentication + `"DELETE MY ACCOUNT"` confirmation plus storage cleanup.
  - External AI (Wings Assistant via `GeminiAiProvider`) stays disabled unless explicitly configured, enforces consent before sending non-identifying child age stages (never names/DOBs/medical records), and flags emergency symptoms.

## 3. Engineering Challenges & Tradeoffs
- **Dashboard & Report Aggregation**: Avoided full-table scans by combining count queries with bounded `PageRequest` windows (`DashboardService`, `ReportService`).
- **Timezone Consistency**: Daily activity summaries and reminder horizons resolve against the parent's configured IANA `timezone` (`ZoneId`) while persisting UTC instants cleanly.
- **Idempotent Notifications**: Used unique `(parent_id, dedup_key)` constraints so refreshing notifications never duplicates alerts while automatically cleaning stale reminders when statuses or lead-days change.
- **Tradeoff — Local Storage vs. Object Storage**: `LocalStorageService` behind `StorageService` makes local and Docker development self-contained while requiring a persistent disk or cloud object-storage bean for ephemeral container platforms.
- **Bundle Splitting**: Replaced eager static route imports in `App.jsx` with `React.lazy` + `<Suspense>` to split Recharts-heavy routes from initial page load.

## 4. Verification & Current Limitations
- Verified end-to-end automated integration tests under Spring Boot `test` profile (H2 `MODE=MySQL`, Flyway `V1`–`V11`) and Vitest + React Testing Library UI integration suites (mocked Axios layer).
- **Current Environment Limitations**: Live MySQL 8 database execution, `docker build`, live Gemini HTTP verification, and interactive live browser QA remain unexecuted in this workspace due to absent DB/AI credentials and Docker CLI unavailability.
