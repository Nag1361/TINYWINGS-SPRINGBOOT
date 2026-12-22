# Tiny Wings 2.0

*Little steps, beautiful journeys.*

A full-stack baby growth, pediatric health, developmental milestone, daily activity, private memory, early learning, and curated parent-store platform built with **Spring Boot 3.5.9 (Java 21)**, **TiDB Cloud (MySQL-compatible) / Flyway (`V1`–`V14`)**, and **React 19 + Vite 8 + Tailwind CSS v4**.

- **Live Frontend**: https://tinywings-alpha.vercel.app
- **Backend Health Endpoint**: https://tinywings-springboot.onrender.com/api/v1/health

> **Demonstration & Non-Clinical Notice**: Tiny Wings is designed for **synthetic demonstration data only** and is **not intended for real clinical use**. It does not diagnose medical conditions, prescribe medications, calculate clinical growth percentiles, or replace qualified pediatric care.

---

## 1. Project Overview & Objectives
Parents often track infant growth measurements, immunizations, doctor consultations, daily routines, developmental milestones, and keepsake photos across scattered notebooks, phone albums, and portals. Tiny Wings 2.0 consolidates these workflows in a calm, parent-owned web application that emphasizes:
- Strict parent-level ownership and role isolation (`ROLE_PARENT` vs `ROLE_ADMIN`).
- Honest non-clinical boundaries (no fabricated growth percentiles, vaccine schedules, live retailer prices, or simulated AI replies).
- Calm visual design with accessibility, display comfort controls, and child-safe play isolation.
- Clean CI/CD and zero-cost free-tier cloud deployment architecture.

## 2. Implemented Features
- **Authentication & Parent Account**: Registration (`ROLE_PARENT` enforced), login, short-lived in-memory JWT access tokens, rotating `HttpOnly` refresh cookies with SHA-256 hashing and replay revocation, `Origin`/`Referer` checks on cookie endpoints, password change, and per-client auth rate limiting.
- **Baby Profiles & Switcher**: Multi-child management, calculated ages, onboarding prompt, topbar baby switcher, and private portrait uploads.
- **Growth Tracking & Personalized Dashboard**: Weight, height, head circumference history, date-range filtering, summary deltas, interactive Recharts trends, and bounded multi-module dashboard summaries.
- **Core Healthcare Modules**:
  - **Vaccinations**: Parent-entered vaccine schedules, automatic overdue derivation, state transitions, and search/status filtering.
  - **Developmental Milestones**: Categorized tracking (`Physical`, `Cognitive`, `Communication`, `Social-Emotional`, `Other`) and progress breakdowns.
  - **Daily Activities**: Feeding, sleep (derived duration), diaper, bath, play, and other entries with timezone-aware daily & 7-day totals.
  - **Health Records**: Categorized symptoms, medications, allergies, and medical consultations.
  - **Doctor Appointments**: Scheduled/rescheduled/completed/cancelled visits and upcoming reminders.
- **Advanced Modules**:
  - **Memories & Private Gallery**: Categorized timeline with authenticated image streaming (`LocalStorageService` behind `StorageService`, magic-byte/MIME/extension/dimension/path-traversal checks, 5 MB cap).
  - **Notifications & Reminders**: Idempotent reminder sync across vaccinations, appointments, and milestones, configurable reminder lead days, header bell badge, and Notification Centre.
  - **Reports & Analytics**: Interactive module summaries, date-range filtering, formula-injection-safe CSV export, and print / Save-as-PDF layout.
  - **Wings Assistant (Configurable Gemini AI)**: Server-side `GeminiAiProvider` with primary model + optional `AI_FALLBACK_MODELS` chaining, bounded retries/backoff, `thought: true` filtering, sanitized `correlationId` + `errorCategory` logging, opt-in non-identifying child context, unsafe infant sleep product exclusion, English/Telugu/Hindi support, urgent-symptom alerts, and rate limiting.
  - **Wings Comfort**: Day, Warm, and Night display themes, warmth tint, brightness, reduced motion (`prefers-reduced-motion` synced), larger text, gentle audio toggle, and screen break reminders (application-level preferences only, not medical eye-protection devices).
  - **Wings Play**: DOB-based developmental stage hub (offline-first sensory ideas for `<18m`, opt-in co-play for `18–24m`, 8 playable educational mini-games for older stages) with session timer, offline pause screen, adult return gate, and strict isolation from healthcare PHI and store links.
  - **Wings Store & Admin Catalog**: Parent-only curated external discovery directory (`/store`, `/store/wishlist`, `/store/product/:slug`) linking over HTTPS to allowlisted retailer domains (Amazon India, Myntra, FirstCry, Apollo Pharmacy) with no fabricated prices, stock, or payment processing.
  - **Admin Console**: Isolated `ROLE_ADMIN` console (`/admin`, `/admin/catalog`, `/admin/audit-logs`) showing aggregate non-PHI metrics, catalog publish/unpublish controls, and administrative audit logs.
  - **Account Settings & Privacy**: Unit/timezone/reminder preferences, AI consent toggle, parent-scoped JSON personal data export, and permanent account deletion with password re-authentication and uploaded file cleanup.

## 3. Technology Stack
- **Backend**: Java 21, Spring Boot 3.5.9, Spring Security, JJWT 0.12.6, Spring Data JPA, Hibernate (`ddl-auto=validate`), Jakarta Validation, Flyway (`V1`–`V14`), SpringDoc OpenAPI (disabled in `prod`), MySQL Connector/J, H2 (automated test compatibility mode), JUnit 5, Mockito, MockMvc.
- **Frontend**: React 19, Vite 8 (route-level `React.lazy` code splitting + top-level `ErrorBoundary`), React Router 7, Tailwind CSS v4, Motion (`motion/react`), Axios, Recharts, Lucide React, Oxlint, Vitest, React Testing Library.
- **Database & Hosting**: TiDB Cloud (MySQL-compatible, TLS), Vercel (frontend + API rewrite proxy), Render (Docker backend), GitHub Actions (CI, automatic Vercel CD, manually gated Render CD).

## 4. Architecture Diagram

```mermaid
flowchart LR
    U[Parent / Admin Browser] -->|HTTPS| V[Vercel Frontend<br/>React 19 + Vite 8]
    V -->|/api/v1/* rewrite| R[Render Backend<br/>Spring Boot 3.5.9 / Java 21]
    R -->|TLS + Runtime DB User<br/>DML only| T[(TiDB Cloud<br/>MySQL-compatible<br/>Flyway V1–V14)]
    M[Manual Migration Job / Operator<br/>Migration DB User<br/>DDL + Flyway] -->|TLS| T
    R -->|x-goog-api-key| G[Gemini API<br/>Primary + Optional Fallbacks]
    R -->|Local Ephemeral Disk| S[(/app/uploads<br/>Private Media)]
    R -.->|HTTPS Outbound Links| E[Verified Retailers<br/>Amazon IN / Myntra / FirstCry / Apollo]
    GH[GitHub Actions] -->|ci.yml on push/PR| V
    GH -.->|deploy-backend.yml<br/>manual + migrations_verified=true| R
```

## 5. Local Development Setup (Windows PowerShell)

### Prerequisites
- JDK 21 (`C:\Program Files\Java\jdk-21`)
- Node.js 22+ and npm
- MySQL 8 (local instance or TiDB Cloud dev database)

### 1. Configure Environment Files
Copy templates and fill in your local values (never commit `.env` files):
```powershell
Copy-Item backend\tiny-wings-api\.env.example backend\tiny-wings-api\.env
Copy-Item frontend\.env.example frontend\.env
```

### 2. Start Backend API (`http://localhost:8080`)
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
cd backend\tiny-wings-api
.\mvnw.cmd clean verify
.\mvnw.cmd spring-boot:run
```

### 3. Start Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm ci
npm run dev
```

### Run Frontend Quality Checks
```powershell
cd frontend
npm run lint
npm test
npm run build
```

## 6. Environment Variable Reference (Placeholders Only)
Full descriptions live in [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md).

| Location | Variable | Example Placeholder |
| :--- | :--- | :--- |
| Backend | `SPRING_PROFILES_ACTIVE` | `dev` / `prod` |
| Backend | `DB_URL` | `jdbc:mysql://HOST:PORT/tiny_wings?sslMode=VERIFY_IDENTITY&serverTimezone=UTC` |
| Backend | `DB_USERNAME` / `DB_PASSWORD` | `CHANGE_ME_DB_APP_USER` / `CHANGE_ME_STRONG_DB_PASSWORD` |
| Backend | `JWT_SECRET` | `CHANGE_ME_TO_A_RANDOM_64_CHAR_SECRET` |
| Backend | `CORS_ALLOWED_ORIGINS` | `https://tinywings-alpha.vercel.app` |
| Backend | `COOKIE_SECURE` / `COOKIE_SAME_SITE` | `true` / `Lax` |
| Backend | `STORAGE_LOCAL_DIR` | `/app/uploads` |
| Backend | `SWAGGER_ENABLED` / `API_DOCS_ENABLED` | `false` / `false` (in `prod`) |
| Backend | `AI_ENABLED` / `AI_PROVIDER` / `AI_MODEL` | `true` / `gemini` / `gemini-3.1-flash-lite` |
| Backend | `AI_API_KEY` / `AI_FALLBACK_MODELS` | `CHANGE_ME_GEMINI_KEY` / *(optional CSV)* |
| Backend | `ADMIN_BOOTSTRAP_ENABLED` | `false` (set `true` once with `ADMIN_BOOTSTRAP_EMAIL` & `ADMIN_BOOTSTRAP_PASSWORD`, then disable) |
| Frontend | `VITE_API_BASE_URL` | `/api/v1` (prod proxy) or `http://localhost:8080/api/v1` (local) |

## 7. Database Architecture & Migrations (`V1`–`V14`)
- Production runs on **TiDB Cloud (MySQL-compatible)** with **Flyway migrations `V1`–`V14`** and Hibernate `spring.jpa.hibernate.ddl-auto=validate` (no destructive auto-DDL).
- **Separate Restricted Database Accounts**:
  - **Runtime Account** (used by Render): restricted to required DML permissions (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) on the application schema—no schema-dropping or DDL privileges.
  - **Migration Account** (used only by operator / controlled migration runs): holds DDL privileges required to execute Flyway migrations.
- **Never modify previously applied migrations (`V1`–`V14`)**. Always add a new sequential version (`V15__...sql`).

## 8. CI/CD Pipelines
- **GitHub Actions CI (`.github/workflows/ci.yml`)**: Runs on pushes and pull requests to `main`/`master`. Executes `backend` (`./mvnw clean verify -B` on JDK 21) and `frontend` (`npm ci`, `npm run lint`, `npm test`, `npm run build` on Node 22).
- **Automatic Vercel CD (`deploy-frontend` job in `.github/workflows/ci.yml`)**: Automatically deploys production frontend to Vercel (`https://tinywings-alpha.vercel.app`) on pushes to `main` after both `backend` and `frontend` CI jobs pass.
- **Manually Triggered Render CD (`.github/workflows/deploy-backend.yml`)**: Runs via `workflow_dispatch` on `main` only when the operator explicitly sets `migrations_verified=true`. Re-runs `./mvnw clean verify -B` before invoking `RENDER_DEPLOY_HOOK`.

## 9. Safe Migration, Release Verification & Rollback Limitations
1. Back up the database before applying any new Flyway migration.
2. Apply and validate the new migration using the **migration DB account** against staging/production.
3. Trigger `Deploy Backend to Render` manually with `migrations_verified=true`.
4. Verify `GET https://tinywings-springboot.onrender.com/api/v1/health` returns `{"status":"UP"}` and confirm smoke flows on `https://tinywings-alpha.vercel.app`.
5. **Rollback Limitations**: Reverting application code on Render/Vercel is fast, but **Flyway Community does not perform automatic schema rollbacks**. Schema changes should be backward-compatible (expand-and-contract) so an older app revision can still run safely while fixing forward.

## 10. Verified Test & Smoke Results
- **Backend Automated Tests**: **31 passed**, 0 failures, 0 errors, 0 skipped across 19 test classes (`mvnw clean verify`, H2 `MODE=MySQL`).
- **Frontend Automated Tests**: **37 passed** across **19/19 test files**, 0 failures, 0 skipped (`vitest run`), **0 warnings / 0 errors** (`oxlint` across 92 files), production build succeeded (`vite build` in `2.36s`).
- **Database Migrations**: **14 migrations (`V1`–`V14`)** validated with Flyway and Hibernate `ddl-auto=validate`.
- **Production Smoke Checks**: **12 user-reported production smoke checks passed** against the live deployment (`tinywings-alpha.vercel.app` + `tinywings-springboot.onrender.com`).

## 11. Free-Tier Limitations & Known Constraints
- **Render Cold Starts**: Free-tier backend instances spin down when idle; the first request after inactivity may take 30–60+ seconds.
- **Ephemeral Uploaded Files**: Without a paid persistent disk mounted at `/app/uploads` (or external object storage such as S3/R2), uploaded baby portraits and memory images do not survive Render container restarts or redeploys.
- **Database & Gemini Quotas**: TiDB Cloud free-tier storage/connection limits and Gemini API rate/demand spikes (`HTTP 429`/`503 UNAVAILABLE`) can temporarily throttle requests.
- **AI Reliability**: Wings Assistant depends on upstream Gemini availability (`gemini-3.1-flash-lite` primary + optional `AI_FALLBACK_MODELS`). It never fabricates offline answers.
- **Manual Migration Approval**: Production backend deploys intentionally require manual `workflow_dispatch` confirmation (`migrations_verified=true`) rather than auto-running destructive DDL.
- **Synthetic Data Only**: Intended solely for portfolio demonstration using synthetic data; **not for real clinical, medical, or emergency use**.

## 12. Portfolio Presentation & Future Improvements
Tiny Wings 2.0 demonstrates end-to-end engineering across modular monolith Spring Boot design, database migrations, stateless JWT + rotating cookie auth, RBAC/ownership isolation, multimodal/LLM integration with safety boundaries, accessible motion-driven React UI, and gated CI/CD.

**Future Improvements**:
- Durable private object storage (S3/Cloudflare R2) implementing `StorageService` for persistent media on free/ephemeral hosts.
- Distributed rate limiting (if scaling beyond a single backend instance).
- Approved affiliate API/feed integration with clear disclosures for Wings Store.
- Automated Playwright end-to-end regression suite in CI.
- Independent legal/privacy compliance review prior to any real-world family onboarding.

## Project Structure
```text
tinywings-springboot/
├── .github/workflows/
│   ├── ci.yml                      # CI + automatic Vercel CD (on push to main)
│   └── deploy-backend.yml          # Manual gated Render CD (migrations_verified=true)
├── .env.example                    # Root environment template (placeholders only)
├── docker-compose.yml              # Local MySQL 8 + Spring Boot API stack
├── backend/tiny-wings-api/         # Spring Boot 3.5.9 modular monolith API
│   ├── Dockerfile                  # Multi-stage JDK 21 -> non-root JRE 21 image
│   ├── .dockerignore
│   └── src/main/
│       ├── java/com/tiny_wings/    # auth, baby, growth, vaccination, milestone, activity, health,
│       │                           # appointment, memory, notification, report, ai, settings,
│       │                           # dashboard, admin, catalog
│       └── resources/db/migration/ # Flyway V1__ through V14__ SQL migrations
├── frontend/                       # React 19 + Vite 8 + Tailwind CSS v4 SPA
│   ├── configure-proxy.mjs         # Configures Vercel API rewrite proxy
│   ├── vercel.json                 # Vercel rewrite configuration
│   └── src/                        # components, context, pages, services, utils, test
└── docs/                           # Architecture, Schema, API, Audit, Setup, Deployment, Security
```

## Documentation Index
- [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) · [docs/ENVIRONMENT_VARIABLES.md](docs/ENVIRONMENT_VARIABLES.md) · [docs/SECURITY_CHECKLIST.md](docs/SECURITY_CHECKLIST.md)
- [docs/PRODUCTION_READINESS.md](docs/PRODUCTION_READINESS.md) · [docs/PHASE12_PROGRESS.md](docs/PHASE12_PROGRESS.md) · [docs/ADMIN_ARCHITECTURE.md](docs/ADMIN_ARCHITECTURE.md)
- [docs/SETUP.md](docs/SETUP.md) · [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) · [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md) · [docs/FINAL_AUDIT.md](docs/FINAL_AUDIT.md) · [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) · [docs/TEST_REPORT.md](docs/TEST_REPORT.md)
