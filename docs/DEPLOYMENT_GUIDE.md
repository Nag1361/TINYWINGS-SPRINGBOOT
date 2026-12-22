# Tiny Wings 2.0 — Deployment Guide

Current Live Architecture (**free-tier demonstration deployment — synthetic data only**):
- **Frontend**: Vercel — https://tinywings-alpha.vercel.app
- **Backend**: Render (Docker, Java 21 / Spring Boot 3.5.9) — https://tinywings-springboot.onrender.com/api/v1/health
- **Database**: TiDB Cloud (MySQL-compatible, TLS, Flyway `V1`–`V14`)
- **AI**: Gemini API (`gemini-3.1-flash-lite` primary + optional `AI_FALLBACK_MODELS`)
- **Storage**: Local container disk (`/app/uploads`, **ephemeral on free tier**)

## 1. TiDB Cloud Database & Separate Accounts
1. Create a TiDB Cloud cluster and database (e.g. `tiny_wings`).
2. Maintain **two separate restricted accounts**:
   - **Runtime account** (configured on Render): grant DML privileges only (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) on the application schema—do **not** grant `DROP`/`ALTER`/DDL or admin rights.
   - **Migration account** (operator / controlled migration execution only): grant DDL privileges needed for Flyway (`CREATE`, `ALTER`, `INDEX`, `REFERENCES`, plus DML).
3. Use TLS-verified JDBC URL:
   `jdbc:mysql://HOST:PORT/tiny_wings?sslMode=VERIFY_IDENTITY&serverTimezone=UTC`
4. Back up before applying any migration:
   ```powershell
   mysqldump --single-transaction --routines --triggers -h HOST -P PORT -u MIGRATION_USER -p tiny_wings > backup_YYYYMMDD.sql
   ```
   Test restore into an isolated schema and verify `flyway_schema_history` matches the expected version (`14`).

## 2. Backend Service (Render)
- **Root directory**: `backend/tiny-wings-api`
- **Build**: Multi-stage `Dockerfile` (JDK 21 build → non-root `tinywings` JRE 21 runtime, health check on `/api/v1/health`).
- **Environment variables**: See [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md) (`SPRING_PROFILES_ACTIVE=prod`, `COOKIE_SECURE=true`, `SWAGGER_ENABLED=false`, `API_DOCS_ENABLED=false`, runtime DB credentials, fresh `JWT_SECRET`, `CORS_ALLOWED_ORIGINS=https://tinywings-alpha.vercel.app`).
- **One-time admin provisioning**: Set `ADMIN_BOOTSTRAP_ENABLED=true`, `ADMIN_BOOTSTRAP_EMAIL`, and `ADMIN_BOOTSTRAP_PASSWORD` (12+ chars) for first boot only. Verify provisioning in logs, then immediately clear both credentials and set `ADMIN_BOOTSTRAP_ENABLED=false`.
- **Storage limitation**: Render free-tier filesystems are ephemeral; uploaded baby portraits and memory images do not persist across container restarts or redeploys unless a persistent disk or external object storage (`StorageService` implementation) is attached.

## 3. Frontend (Vercel)
1. Ensure API rewrite proxy points to the backend origin (so refresh cookies stay first-party):
   ```powershell
   node frontend/configure-proxy.mjs https://tinywings-springboot.onrender.com
   ```
2. Build settings: Root `frontend`, Framework `Vite`, Build `npm run build`, Output `dist`, `VITE_API_BASE_URL=/api/v1`.

## 4. CI/CD Workflows
- **GitHub Actions CI (`.github/workflows/ci.yml`)**: Runs on pushes and pull requests to `main`/`master`:
  - `backend`: `./mvnw clean verify -B` (JDK 21)
  - `frontend`: `npm ci`, `npm run lint`, `npm test`, `npm run build` (Node 22)
- **Automatic Vercel CD (`deploy-frontend` in `.github/workflows/ci.yml`)**: Runs automatically on push to `main` after both `backend` and `frontend` jobs succeed (`VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `VERCEL_TOKEN`).
- **Manual Render CD (`.github/workflows/deploy-backend.yml`)**: Triggered manually via `workflow_dispatch` on `main` with required boolean `migrations_verified=true`. Re-runs `./mvnw clean verify -B` and triggers `RENDER_DEPLOY_HOOK`.

## 5. Safe Migration, Release & Rollback Procedure
1. Add only new sequential migrations (`V15__...sql`); never edit previously applied migrations (`V1`–`V14`).
2. Take a database backup, then apply and validate the migration using the **migration DB account**.
3. Merge/push to `main` so CI passes and Vercel automatically deploys the frontend.
4. Trigger `Deploy Backend to Render` manually with `migrations_verified=true`.
5. Confirm `GET https://tinywings-springboot.onrender.com/api/v1/health` returns `UP` and verify core flows on `https://tinywings-alpha.vercel.app`.
6. **Rollback limitations**: Vercel/Render code rollbacks are fast, but **Flyway Community does not auto-rollback schema migrations**. Keep migrations backward-compatible (expand-and-contract) and fix forward if a schema issue occurs.

## 6. Free-Tier Operational Constraints
- **Render cold starts**: First request after idle spin-down can take 30–60+ seconds.
- **Ephemeral uploads**: Local `/app/uploads` files are lost on container restart/redeploy.
- **Quotas & AI availability**: TiDB Cloud free-tier limits and Gemini `429`/`503 UNAVAILABLE` demand spikes can throttle requests temporarily.
- **Manual migration gate**: Backend deployments require explicit operator approval (`migrations_verified=true`).
