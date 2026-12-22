# Tiny Wings 2.0 — Environment Variables Reference

All templates use placeholders only. **Never commit real `.env` files or secrets.**

## Backend (`backend/tiny-wings-api`)

| Variable | Required in Prod | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Yes | `dev` | Set to `prod` in production |
| `PORT` | Managed by host | `8080` | HTTP server port |
| `DB_URL` | Yes | local dev URL | JDBC MySQL URL (use `sslMode=VERIFY_IDENTITY&serverTimezone=UTC` in prod) |
| `DB_USERNAME` | Yes | placeholder | Dedicated non-root app DB user |
| `DB_PASSWORD` | Yes | placeholder | Strong database password |
| `DB_POOL_MAX` | Optional | `10` | HikariCP max pool size |
| `DB_POOL_MIN_IDLE` | Optional | `2` | HikariCP minimum idle connections |
| `JWT_SECRET` | Yes | none | Random secret (minimum 32 chars; recommend 64+ hex chars) |
| `JWT_EXPIRATION_MS` | Optional | `900000` | Access token TTL (15 min) |
| `JWT_REFRESH_EXPIRATION_MS` | Optional | `604800000` | Refresh token TTL (7 days) |
| `CORS_ALLOWED_ORIGINS` | Yes | `http://localhost:5173` | Exact allowed origin(s), comma-separated, no trailing slash |
| `COOKIE_SECURE` | Yes | `true` in prod | HTTPS-only refresh cookie flag |
| `COOKIE_SAME_SITE` | Optional | `Lax` | Cookie SameSite policy |
| `STORAGE_LOCAL_DIR` | Yes | `./uploads` | Mount a persistent private disk at `/app/uploads` in prod |
| `STORAGE_MAX_FILE_BYTES` | Optional | `5242880` | 5 MB upload ceiling |
| `AUTH_LOGIN_RATE_LIMIT` | Optional | `10` | Login attempts per minute |
| `AUTH_REGISTER_RATE_LIMIT` | Optional | `20` | Registration attempts per minute |
| `SWAGGER_ENABLED` | Optional | `false` in prod | Keep `false` in production |
| `API_DOCS_ENABLED` | Optional | `false` in prod | Keep `false` in production |
| `AI_ENABLED` | Optional | `false` | Enables Wings Assistant when key + model are set |
| `AI_PROVIDER` | Optional | `gemini` | Provider identifier |
| `AI_API_KEY` | When AI enabled | empty | Server-only Gemini API key (never expose to frontend) |
| `AI_PROVIDER_BASE_URL` | Optional | `https://generativelanguage.googleapis.com/v1beta` | Gemini API base URL |
| `AI_MODEL` | When AI enabled | empty | Active primary model (`gemini-3.1-flash-lite` verified in dev) |
| `AI_FALLBACK_MODELS` | Optional | empty | Comma-separated verified fallback model IDs |
| `AI_TIMEOUT_SECONDS` | Optional | `45` | Per-attempt read timeout |
| `AI_MAX_OUTPUT_TOKENS` | Optional | `1500` | Output token cap (clamped 128–4096) |
| `AI_MAX_RETRIES` | Optional | `2` | Bounded retries per model on 429/502/503/504/timeout |
| `AI_RETRY_BACKOFF_MS` | Optional | `800` | Linear retry backoff base in ms |
| `AI_RATE_LIMIT_PER_MINUTE` | Optional | `10` | Per-user AI messages per minute |
| `ADMIN_BOOTSTRAP_ENABLED` | One-time only | `false` | Set `true` only once to seed initial admin, then disable |
| `ADMIN_BOOTSTRAP_EMAIL` | One-time only | empty | Remove after initial admin is created |
| `ADMIN_BOOTSTRAP_PASSWORD` | One-time only | empty | 12+ chars; remove after initial admin is created |

## Frontend (`frontend`)

| Variable | Required in Prod | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Yes | `/api/v1` (prod proxy) | Backend API base path. Use `/api/v1` when proxying via Vercel rewrites. |

## Database Account Separation & CI/CD Secrets
- **Separate TiDB Cloud Accounts**:
  - **Runtime DB user** (Render `DB_USERNAME` / `DB_PASSWORD`): DML only (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) — no DDL privileges.
  - **Migration DB user** (operator-only migration runs): DDL + DML privileges required to apply Flyway `V1`–`V14` and future sequential migrations.
- **GitHub Actions Secrets** (configured in repository settings, never committed):
  - `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `VERCEL_TOKEN` (used by `.github/workflows/ci.yml` `deploy-frontend`)
  - `RENDER_DEPLOY_HOOK` (used by `.github/workflows/deploy-backend.yml` manual `workflow_dispatch`)

