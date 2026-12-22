# Tiny Wings 2.0 — Deployment Guide

Intended production target architecture:
- **Database**: Railway MySQL 8 (managed MySQL service)
- **Backend API**: Render Web Service (Docker runtime using `backend/tiny-wings-api/Dockerfile`)
- **Frontend SPA**: Vercel Static / Vite Hosting (`frontend/`)
- **Private Media**: Persistent volume or S3/object storage implementation behind `StorageService` (do **not** expose uploads publicly)

---

## 1. Database Provisioning (Railway MySQL 8)
1. Provision a MySQL 8 database service on Railway (or managed MySQL 8 provider with TLS enabled).
2. Capture host, port, database name, username, and password.
3. Construct JDBC URL with TLS:
   ```
   jdbc:mysql://<host>:<port>/<database>?useSSL=true&requireSSL=true&serverTimezone=UTC
   ```
4. Flyway migrations (`classpath:db/migration`, `V1`–`V11`) execute automatically on Spring Boot startup against the target MySQL schema with Hibernate validation (`ddl-auto=validate`).

## 2. Backend Deployment (Render Docker Web Service)
1. Create a Render Web Service connected to the repository:
   - **Root Directory**: `backend/tiny-wings-api`
   - **Environment**: Docker (`Dockerfile` performs a multi-stage JDK 21 build + JRE 21 non-root `tinywings` runtime user and `HEALTHCHECK` against `/api/v1/health`).
2. Configure required Render environment variables (never commit real values):
   - `SPRING_PROFILES_ACTIVE=prod`
   - `PORT=8080` (or platform-injected port)
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
   - `JWT_SECRET` (minimum 64 random hex/base64 characters)
   - `JWT_EXPIRATION_MS=900000`
   - `JWT_REFRESH_EXPIRATION_MS=604800000`
   - `CORS_ALLOWED_ORIGINS=https://your-frontend-domain.com` (exact origins, no wildcard)
   - `COOKIE_SECURE=true`
   - `COOKIE_SAME_SITE=Lax` (or `None` only when HTTPS cross-origin cookies are strictly required)
   - `SWAGGER_ENABLED=false`
   - `API_DOCS_ENABLED=false`
   - `STORAGE_LOCAL_DIR=/app/uploads` (backed by persistent storage)
   - Optional AI: `AI_ENABLED=false` (set `true`, `AI_PROVIDER=gemini`, `AI_API_KEY`, `AI_MODEL` only when activating Wings Assistant)

## 3. Frontend Deployment (Vercel)
1. Import `frontend/` as the Vercel Root Directory.
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
2. Configure `VITE_API_BASE_URL` pointing to your backend API (or same-site `/api/v1` proxy).
3. `frontend/vercel.json` is included for React Router SPA rewrites (`/(.*) -> /index.html`).

## 4. Cross-Origin Authentication & Cookie Strategy
- Tiny Wings stores the short-lived access JWT in React memory and stores the refresh token in an `HttpOnly` cookie (`tw_refresh_token`, path `/api/v1/auth`).
- **Recommended production topology**: Serve frontend (`app.yourdomain.com`) and backend (`api.yourdomain.com`) under the **same registrable domain** (or proxy `/api/*` via custom domain/reverse proxy) so `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=Lax` work reliably across modern browsers without third-party cookie blocking.
- Avoid weakening cookie settings or enabling wildcard CORS origins.

## 5. Persistent Private Image Storage
- `LocalStorageService` writes uploaded baby portraits and memory images to `STORAGE_LOCAL_DIR` outside static HTTP roots.
- **Deployment Blocker Without Persistent Storage**: Ephemeral container filesystems lose local uploads on redeployment/restart. Before public rollout with photo uploads, either attach a persistent disk at `/app/uploads` or provide an S3-compatible / GCS `StorageService` bean.

## 6. Post-Deployment Smoke Checks & Backups
1. `GET /api/v1/health` -> expects `200 OK` (`status: UP`).
2. Verify Swagger UI (`/swagger-ui.html`) and `/v3/api-docs` are disabled in `prod`.
3. Register a test parent -> verify cookie flags (`HttpOnly; Secure`), create baby, log growth/vaccination/memory, upload/fetch private image, refresh browser, log out.
4. Schedule automated MySQL snapshots on Railway before schema/app upgrades and verify Flyway rollback/restore procedures on a staging copy first.
