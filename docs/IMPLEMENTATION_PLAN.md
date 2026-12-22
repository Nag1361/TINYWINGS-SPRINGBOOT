# Tiny Wings 2.0 — Implementation Plan

## 1. Baseline Audit Findings (Verified)
- **Java**: JDK 21.0.9 (`C:\Program Files\Java\jdk-21`).
- **Backend**: `backend/tiny-wings-api/pom.xml` uses Spring Boot `4.2.0` parent and Boot 4 starter artifact IDs (`spring-boot-starter-webmvc`, `spring-boot-starter-flyway`, `*-test` starters). `application.properties` only declares `spring.application.name=tiny-wings-api`. `db/migration` is empty. Existing surefire report shows `TinyWingsApiApplicationTests.contextLoads` failed (`Failed to determine a suitable driver class`).
- **Maven Wrapper**: `.mvn/wrapper/maven-wrapper.properties` targets `apache-maven-3.10.1`, which is not in `~/.m2/wrapper/dists`, whereas `apache-maven-3.9.12` and `3.10.0` are cached.
- **Frontend**: React 19.3.1, Vite 8.3.6, React Router 7.18.6, Axios 1.21.1, Tailwind CSS 4.3.5 + `@tailwindcss/vite` 4.3.5, Oxlint 1.90.0. Baseline `npm run lint` and `npm run build` succeed. `@tailwindcss/vite` is not configured in `vite.config.js`; `lucide-react`, `recharts`, and Vitest/RTL are missing.
- **Database & Infra**: Local MySQL Server 8.0.44 is running on `localhost:3306` (credentials required). Docker is not installed. Root `.gitignore`, `.env.example`, `docker-compose.yml`, `README.md`, and `docs/*` are missing.
- **Older MERN Reference**: `TINYWINGS-MERNSTACK` exists outside the workspace sandbox and is inaccessible from this workspace; implementation proceeds strictly from the Tiny Wings 2.0 specification (documented in `docs/PROJECT_STATUS.md`).

## 2. Target Architecture & Stack
- **Backend**: Spring Boot `3.5.9` (Java 21), Spring Web, Spring Security + JWT (`jjwt 0.12.6`) + BCrypt, Spring Data JPA + Hibernate (`ddl-auto=validate`), Jakarta Validation, Flyway (`flyway-core` + `flyway-mysql`), SpringDoc OpenAPI (`2.8.13`), H2 (`MODE=MySQL`) for isolated automated tests + MySQL 8 for `dev`/`prod`.
- **Frontend**: React 19 + Vite 8 + Tailwind CSS v4 (`@tailwindcss/vite`) + React Router + Axios + Context API (`AuthContext`, `BabyContext`) + Lucide React + Recharts + Vitest/RTL.
- **Auth & Security Strategy**:
  - Access JWT in memory (React state) + Refresh token stored in `HttpOnly`, `SameSite=Lax` cookie (`/api/v1/auth/refresh` & `/api/v1/auth/logout`) with DB-backed `refresh_tokens` table, rotation, revocation, and origin/CSRF protection — avoiding long-lived tokens in `localStorage` while supporting full browser reload session restoration.
  - Strict parent-ownership enforcement on every baby and child-resource query/mutation derived exclusively from Spring Security principal.

## 3. Phased Execution Plan
- **Phase 0 — Foundation Repair**:
  - Reconcile `pom.xml` to Spring Boot `3.5.9` and compatible starters (`web`, `data-jpa`, `security`, `validation`, `flyway-core`, `flyway-mysql`, `jjwt`, `springdoc-openapi`, `h2` test).
  - Point `maven-wrapper.properties` to maintained Maven `3.9.12`.
  - Configure `application.properties`, `application-dev.properties`, `application-prod.properties`, `application-test.properties`.
  - Configure Tailwind v4 in `frontend/vite.config.js` and `frontend/src/index.css`; install `lucide-react`, `recharts`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.
  - Add root `.gitignore`, `.env.example`, `frontend/.env.example`, `backend/tiny-wings-api/.env.example`, `backend/tiny-wings-api/Dockerfile`, `docker-compose.yml`.
- **Phase 1 — Authentication & Parent Profile (Completed)**:
  - `V1__create_users_and_parents.sql` (`users`, `parents`, `refresh_tokens`).
  - `common/` (API response envelope, global exception handler, pagination, local storage abstraction), `security/` (`JwtService`, `JwtAuthenticationFilter`, `CustomUserDetailsService`), `config/` (`SecurityConfig`, `CorsConfig`, `OpenApiConfig`), `auth/`, `user/`, `parent/`.
  - Frontend API client (`api.js`), `AuthContext`, `ProtectedRoute`, `PublicOnlyRoute`, Landing page, Login, Register, Parent Profile.
- **Phase 2 — Baby Management & Onboarding (Completed)**:
  - `V2__create_babies.sql`.
  - `baby/` backend CRUD + strict parent ownership checks + private photo upload/serving endpoint.
  - `BabyContext`, baby switcher in dashboard topbar, onboarding flow, Babies management page.
- **Phase 3 — Growth Tracking & Personalized Dashboard (Completed)**:
  - `V3__create_growth_records.sql`.
  - `growth/` backend CRUD, date-range filtering, summary/deltas (no invented percentiles).
  - `dashboard/` aggregated summary endpoint (`/api/v1/dashboard/{babyId}`).
  - Growth page with Recharts trend charts + personalized Dashboard page wired to real API data.
- **Phase 4 — Core Healthcare Modules (Vertical Slices — Completed)**:
  - `V4__create_vaccinations.sql` (`vaccination/`: CRUD, status SCHEDULED/COMPLETED/OVERDUE/CANCELLED with derived overdue logic, summary, `VaccinationControllerIntegrationTest`).
  - `V5__create_milestones.sql` (`milestone/`: categories PHYSICAL/COGNITIVE/COMMUNICATION/SOCIAL_EMOTIONAL/OTHER, status PLANNED/IN_PROGRESS/ACHIEVED, category summary, non-diagnostic guidance note).
  - `V6__create_activities.sql` (`activity/`: feeding, sleep, diaper, bath, play, other, conditional validation, timezone-aware daily & 7-day breakdown).
  - `V7__create_health_records.sql` (`health/`: illness, symptoms, allergy, medication, consultation, medical note, other, category/date/search filtering, privacy-preserving logging).
  - `V8__create_appointments.sql` (`appointment/`: scheduled, completed, cancelled, rescheduled statuses, upcoming query, non-confirmed disclaimer).
  - Dashboard integration (`DashboardService` bounded queries + `DashboardPage` real-time cards for all healthcare modules).
- **Phase 5 — Extended Functionality (Completed)**:
  - `V9__create_memories.sql` (`memory/`: timeline + secure local storage abstraction with ownership check, path traversal protection, image dimension/magic-byte checks, `StorageService` interface).
  - `V10__create_notifications.sql` (`notification/`: idempotent reminder sync from vaccinations/appointments/milestones, preferences, read/unread, dismissal).
  - `report/` (`ReportController`, `CsvUtils` formula-injection escaping, overview/module/comprehensive analytics, Print/PDF view).
  - `V11__create_ai_tables.sql` (`ai/`: configurable `GeminiAiProvider` via `RestClient`, explicit consent flag + non-identifying age-stage context only, `503` unconfigured state, timeouts, input limits, sliding-window rate limiting, pediatric disclaimer & urgent-symptom flag).
  - `settings/` & `SettingsPage.jsx` (profile, units/timezone, reminder preferences, AI consent, JSON data export, confirmed permanent account deletion with file cleanup, logout).
- **Phase 6 — Integration, Testing, Verification & Documentation**:
  - Comprehensive backend JUnit 5 + Mockito + MockMvc + DB integration tests (auth, ownership IDOR checks, validation, CRUD).
  - Frontend Vitest + React Testing Library tests.
  - Live end-to-end verification in browser (or local MySQL / dev profile) + `docs/ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md`, `docs/API_DOCUMENTATION.md`, `docs/SETUP.md`, `docs/TEST_REPORT.md`, `README.md`.
