# Tiny Wings 2.0 — Setup Guide

## Prerequisites
- **Java**: JDK 21+ (verified with JDK 21.0.9)
- **Node.js & npm**: Node 20+ (verified with Node v25.4.0, npm 11.7.0)
- **Database**: MySQL 8.0+ for `dev`/`prod` profiles (automated tests run against embedded H2 in MySQL compatibility mode)
- **Optional**: Docker & Docker Compose if running via containers

## Environment Configuration
1. Copy the root environment template:
   ```bash
   cp .env.example .env
   ```
2. Configure required values in `.env`:
   - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`
   - `JWT_SECRET` (strong random 64-char hex/base64 secret)
   - `CORS_ALLOWED_ORIGINS` (`http://localhost:5173` for local Vite)
   - Optional AI Assistant (`AI_ENABLED=false` by default): set `AI_ENABLED=true`, `AI_PROVIDER=gemini`, `AI_API_KEY`, and `AI_MODEL` only if enabling live Gemini calls.

## Running Backend (Development Profile)
From `backend/tiny-wings-api`:
```powershell
.\mvnw.cmd spring-boot:run
```
API base URL: `http://localhost:8080/api/v1`  
OpenAPI UI (when running): `http://localhost:8080/swagger-ui.html`

## Running Backend Automated Tests (H2 MySQL Mode)
From `backend/tiny-wings-api`:
```powershell
.\mvnw.cmd clean verify
```
Runs Flyway `V1`–`V11`, Hibernate `ddl-auto=validate`, and all JUnit 5 + MockMvc integration suites against isolated H2.

## Running Frontend
From `frontend`:
```powershell
npm install
npm run dev
```
Development URL: `http://localhost:5173`

## Frontend Lint, Test & Build
From `frontend`:
```powershell
npm run lint
npm test
npm run build
```

## Docker Compose Deployment
```powershell
docker compose up --build
```
