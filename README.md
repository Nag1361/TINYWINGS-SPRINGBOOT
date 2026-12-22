# Tiny Wings 2.0

*Little steps, beautiful journeys.*

A full-stack baby growth, pediatric health, developmental milestone, daily activity, and private memory tracking platform built with **Spring Boot 3.5.9 (Java 21)**, **MySQL 8 / Flyway**, and **React 19 + Vite 8 + Tailwind CSS v4**.

---

## Problem Statement
Parents track infant growth measurements, immunizations, doctor consultations, daily routines, milestones, and photos across scattered notebooks, phone albums, and portals. Tiny Wings 2.0 organizes those workflows in a calm, parent-owned web application without medical overclaims or cluttered dashboards.

## Implemented Features
- **Authentication & Parent Account**: Registration, login, JWT in-memory access tokens, rotating `HttpOnly` refresh cookies with replay revocation, `Origin`/`Referer` checks, password rotation, and per-client auth rate limiting.
- **Baby Profiles & Switcher**: Multi-child management, calculated ages, onboarding prompt, topbar baby switcher, and private portrait uploads.
- **Growth Tracking & Personalized Dashboard**: Weight, height, head circumference history, date-range filtering, summary deltas, interactive Recharts trends, and bounded multi-module dashboard summaries.
- **Core Healthcare Modules**:
  - **Vaccinations**: Parent-entered vaccine schedules, automatic overdue derivation, state transitions, and search/status filtering.
  - **Developmental Milestones**: Categorized tracking (`Physical`, `Cognitive`, `Communication`, `Social-Emotional`, `Other`) and progress breakdowns.
  - **Daily Activities**: Feeding, sleep (derived duration), diaper, bath, play, and other entries with timezone-aware daily & 7-day totals.
  - **Health Records**: Categorized symptoms, medications, allergies, and medical consultations.
  - **Doctor Appointments**: Scheduled/rescheduled/completed/cancelled visits and upcoming reminders.
- **Advanced Modules (Phase 5A–5E)**:
  - **Memories & Private Gallery**: Categorized timeline with authenticated image streaming (`LocalStorageService` behind `StorageService`, magic-byte/MIME/extension/dimension/path-traversal checks).
  - **Notifications & Reminders**: Idempotent reminder sync across vaccinations, appointments, and milestones, configurable reminder lead days, header bell badge, and Notification Centre.
  - **Reports & Analytics**: Interactive module summaries, date-range filtering, formula-injection-safe CSV export, and print / Save-as-PDF layout.
  - **Wings Assistant (Configurable AI)**: Disabled cleanly when `AI_ENABLED=false` or credentials are absent; opt-in non-identifying child age-stage context only; pediatric disclaimer, urgent-symptom alerts, and rate limiting.
  - **Account Settings & Privacy**: Unit/timezone/reminder preferences, AI consent toggle, parent-scoped JSON personal data export, and permanent account deletion with password re-auth and uploaded file cleanup.

## Technology Stack
- **Backend**: Java 21, Spring Boot 3.5.9, Spring Security, JJWT 0.12.6, Spring Data JPA, Hibernate (`ddl-auto=validate`), Jakarta Validation, Flyway (`V1`–`V11`), SpringDoc OpenAPI, MySQL 8 (`mysql-connector-j`), H2 (automated test compatibility mode), JUnit 5, Mockito, MockMvc.
- **Frontend**: React 19, Vite 8 (route-level `React.lazy` code splitting), React Router 7, Tailwind CSS v4, Axios, Recharts, Lucide React, Oxlint, Vitest, React Testing Library.
- **Containers & CI**: Multi-stage non-root `Dockerfile`, `docker-compose.yml`, Vercel SPA rewrite config (`frontend/vercel.json`), GitHub Actions CI (`.github/workflows/ci.yml`).

## Project Structure
```text
tinywings-springboot/
├── .github/workflows/ci.yml        # CI pipeline (Maven verify + frontend lint/test/build)
├── .env.example                    # Root environment template (placeholders only)
├── docker-compose.yml              # MySQL 8 + Spring Boot API stack
├── backend/tiny-wings-api/         # Spring Boot 3.5.9 modular monolith API
│   ├── Dockerfile                  # Multi-stage JDK 21 -> non-root JRE 21 image
│   ├── .dockerignore
│   └── src/main/
│       ├── java/com/tiny_wings/    # auth, baby, growth, vaccination, milestone, activity, health,
│       │                           # appointment, memory, notification, report, ai, settings, dashboard
│       └── resources/db/migration/ # Flyway V1__ through V11__ SQL migrations
├── frontend/                       # React 19 + Vite 8 + Tailwind CSS v4 SPA
│   ├── vercel.json                 # SPA rewrite configuration
│   └── src/                        # components, context, pages (lazy-loaded), services, utils, test
└── docs/                           # Architecture, Schema, API, Audit, Setup, Deployment, Checklist, Tests
```

## Quick Start & Documentation
- **Setup & Local MySQL / Docker Instructions**: [docs/SETUP.md](docs/SETUP.md)
- **System, Security & Auth Architecture (with Mermaid Diagrams)**: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- **Database Schema & ER Diagram (`V1`–`V11`)**: [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)
- **REST API Reference**: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- **Deployment Guide (Vercel + Render + Railway MySQL)**: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- **Technical Project Overview**: [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md)
- **Engineering Audit & Release Checklist**: [docs/FINAL_AUDIT.md](docs/FINAL_AUDIT.md) · [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md)
- **Test Report**: [docs/TEST_REPORT.md](docs/TEST_REPORT.md)

## Security, AI & Known Limitations
- **Medical Boundary**: Tiny Wings is an informational parenting and record-keeping tool only; it does not calculate clinical growth percentiles, invent vaccination schedules, diagnose conditions, or replace pediatric care.
- **AI Limitations**: Wings Assistant does not ship with embedded API keys or hardcoded model names and stays disabled until explicitly configured (`AI_ENABLED`, `AI_API_KEY`, `AI_MODEL`). Automated backend tests verify orchestration via mocked `AiProvider`.
- **Storage Limitation**: Default `LocalStorageService` requires a persistent volume (`/app/uploads`) or an external S3/object-storage `StorageService` bean before production rollout on ephemeral containers.
- **Environment Verification Scope**: Backend and frontend automated tests run against H2 (`MODE=MySQL`) and mocked Axios/AI layers; live MySQL 8 persistence, Docker image build, and interactive browser E2E require credentials and tooling in the target environment.
