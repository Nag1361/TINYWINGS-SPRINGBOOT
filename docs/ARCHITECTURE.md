# Tiny Wings 2.0 — Architecture Overview

## 1. System Architecture
Tiny Wings 2.0 is a modular monolith backend (`Spring Boot 3.5.9`, Java 21) paired with a React 19 + Vite 8 + Tailwind CSS v4 frontend.

```mermaid
flowchart LR
  User["Parent Browser (React 19 + Vite SPA)"] -->|HTTPS JSON + Bearer JWT| API["Spring Boot REST API (/api/v1)"]
  User -->|HttpOnly Cookie (/api/v1/auth)| API
  API --> Sec["Spring Security + JwtAuthenticationFilter"]
  Sec --> Domains["Modular Domain Services (com.tiny_wings.*)"]
  Domains --> DB[("MySQL 8 (Flyway V1-V11)")]
  Domains --> Storage["StorageService (LocalStorageService / Private Media)"]
  Domains --> AI["AiProvider (GeminiAiProvider, Optional)"]
```

## 2. Backend Layered Architecture & Module Relationships

```mermaid
flowchart TD
  Ctrl["Controllers (@RestController, Jakarta Validation, Rate Limiters)"] --> Svc["Services (@Transactional, Ownership & Business Logic)"]
  Svc --> Repo["Spring Data JPA Repositories (Parent/Baby Scoped Queries)"]
  Svc --> Store["StorageService Abstraction"]
  Svc --> Provider["AiProvider Abstraction"]
  Repo --> Flyway["Flyway Schema (V1-V11) + Hibernate validate"]
```

- **Authentication & Parent**: `auth`, `user`, `parent`, `settings` (`AuthRateLimiter`, `RefreshCookieHelper`, `JwtService`, `JwtAuthenticationFilter`).
- **Child Care Core**: `baby`, `growth`, `vaccination`, `milestone`, `activity`, `health`, `appointment`, `dashboard`.
- **Extended Modules**: `memory` (`StorageService`), `notification`, `report` (`CsvUtils`), `ai` (`AiRateLimiter`, `GeminiAiProvider`).

## 3. Authentication & Refresh Token Sequence

```mermaid
sequenceDiagram
  participant B as Browser SPA
  participant C as AuthController
  participant S as AuthService
  participant DB as MySQL / DB

  B->>C: POST /api/v1/auth/login (email, password)
  C->>S: Check AuthRateLimiter & authenticate (BCrypt)
  S->>DB: Save SHA-256(refreshToken) in refresh_tokens
  C-->>B: 200 OK (in-memory Access JWT + HttpOnly tw_refresh_token cookie)
  B->>C: GET /api/v1/babies (Authorization: Bearer JWT)
  C-->>B: 200 OK (parent-scoped data)
  B->>C: POST /api/v1/auth/refresh (Origin check + Cookie)
  C->>S: Verify & rotate refresh token (revoke all if reused)
  C-->>B: 200 OK (new Access JWT + rotated cookie)
```

## 4. Frontend API & Context Flow

```mermaid
flowchart LR
  AuthCtx["AuthContext (in-memory accessToken)"] --> Axios["Axios client (withCredentials + 401 refresh retry)"]
  BabyCtx["BabyContext (selectedBaby persistence)"] --> Pages["Lazy-Loaded Feature Pages"]
  Pages --> Axios
  Pages --> Bell["NotificationBell (tw:notifications-changed sync)"]
```

## 5. Production Deployment Architecture

```mermaid
flowchart LR
  Vercel["Vercel SPA (frontend/dist, vercel.json)"] -->|"Same-Site / Custom Domain HTTPS"| Render["Render Docker API (Dockerfile, non-root)"]
  Render --> Railway[("Railway MySQL 8 (TLS)")]
  Render --> Vol["Persistent Private Storage (/app/uploads or S3)"]
  Render -.->|"Optional AI_ENABLED=true"| Gemini["Gemini REST API"]
```

## 6. Key Security & Privacy Controls
- **Authentication**: Short-lived access JWT in React memory; rotating SHA-256 refresh tokens in `HttpOnly` cookies with `Origin`/`Referer` validation and `AuthRateLimiter` brute-force throttling.
- **Ownership (IDOR Prevention)**: All endpoints derive `parentId` from `SecurityUtils` and reject cross-parent `babyId` or child ID access with `404`.
- **Private Media**: `LocalStorageService` validates extensions, MIME types, magic bytes, image dimensions, configurable `5 MB` cap, and normalized paths; `BabyService.deleteBaby` and `SettingsService.deleteAccount` purge stored image files.
- **Security Headers & Hardening**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`; `application-prod.properties` disables Swagger UI, OpenAPI docs, and stacktrace exposure.
