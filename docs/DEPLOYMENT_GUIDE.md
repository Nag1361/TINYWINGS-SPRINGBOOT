# Tiny Wings 2.0 — Deployment Guide (Phase 13 Prep)

Target Architecture: **Vercel (Frontend)** + **Render/Railway (Spring Boot Docker Backend)** + **Managed MySQL 8** + **Persistent Private Disk** + **Gemini API**.

## 1. Managed MySQL 8
1. Create an isolated production database (e.g. `tiny_wings`) and a **dedicated non-root user** with DML + DDL privileges (required for Flyway `V1`–`V14`).
2. Obtain the TLS-enabled JDBC connection URL:
   `jdbc:mysql://HOST:PORT/tiny_wings?sslMode=VERIFY_IDENTITY&serverTimezone=UTC`
3. Configure automated daily backups and verify restore procedures before inviting families.

## 2. Backend Container (Render / Railway)
- **Root directory**: `backend/tiny-wings-api`
- **Build**: Uses included multi-stage `Dockerfile` (Java 21, non-root `tinywings` user, health check on `/api/v1/health`).
- **Persistent Disk**: Mount a private writable disk at `/app/uploads` (without persistent storage, uploaded baby photos and memories are lost on redeploy).
- **Environment Variables**: Configure all required variables from [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md) with `SPRING_PROFILES_ACTIVE=prod`, `COOKIE_SECURE=true`, `SWAGGER_ENABLED=false`, `API_DOCS_ENABLED=false`, `AI_MODEL=gemini-3.1-flash-lite`, and fresh secrets.
- **One-Time Admin Provisioning**: Set `ADMIN_BOOTSTRAP_ENABLED=true`, `ADMIN_BOOTSTRAP_EMAIL`, and `ADMIN_BOOTSTRAP_PASSWORD` (12+ chars) for first boot only. Once confirmed in logs, stop, clear both values, and set `ADMIN_BOOTSTRAP_ENABLED=false`.

## 3. Frontend (Vercel)
1. Configure API proxy rewrites so refresh cookies stay first-party:
   ```powershell
   node frontend/configure-proxy.mjs https://YOUR-API-HOST
   ```
2. Deploy with:
   - **Root Directory**: `frontend`
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Env Var**: `VITE_API_BASE_URL=/api/v1`
3. Set backend `CORS_ALLOWED_ORIGINS` to the exact deployed Vercel HTTPS origin (no trailing slash).

## 4. Database Backup & Restore
- **Backup**: `mysqldump --single-transaction --routines --triggers -h HOST -u USER -p tiny_wings > backup_YYYYMMDD.sql`
- **Restore**: Test restoring `backup_YYYYMMDD.sql` into a disposable schema (`mysql -h HOST -u USER -p tiny_wings_restore < backup_YYYYMMDD.sql`) and verify `flyway_schema_history` matches version 14.

## 5. Post-Deployment Smoke Checks
1. `GET https://YOUR-FRONTEND-HOST/api/v1/health` returns `{"success":true,"data":{"status":"UP","service":"tiny-wings-api"}}`.
2. Register synthetic parent, create baby, upload synthetic PNG, verify reload persistence and cross-account `403`/`404` isolation.
3. Verify Wings Assistant reply, Wings Store HTTPS retailer links, and confirm `/admin` rejects `PARENT` accounts.
