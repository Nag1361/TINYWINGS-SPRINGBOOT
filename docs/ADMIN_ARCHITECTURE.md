# Tiny Wings 3.0 — Admin Foundation Architecture (Phase 9)

## 1. Core Security & Role Boundaries
- **Roles**: `UserRole.PARENT` and `UserRole.ADMIN` (`users.role`).
- **Public Registration Hardening**: `POST /api/v1/auth/register` unconditionally sets `UserRole.PARENT` and creates a linked `parents` row. Any client-supplied role property is ignored.
- **Zero Hardcoded Credentials**: Administrative provisioning is implemented in `AdminBootstrapRunner` (`app.admin.bootstrap.enabled=false` by default). An initial `ADMIN` user is created only when `ADMIN_BOOTSTRAP_ENABLED=true`, `ADMIN_BOOTSTRAP_EMAIL`, and a 12+ character `ADMIN_BOOTSTRAP_PASSWORD` are explicitly supplied via environment variables.
- **Parent Profile Separation**:
  - `ADMIN` users authenticate through `CustomUserDetailsService` and `AuthService` with `parentId = null`.
  - `SecurityUtils.currentParentId()` throws `AccessDeniedException` (`403 Forbidden`) whenever `parentId == null`, preventing `ADMIN` accounts from reading or mutating parent-scoped family healthcare resources (`/api/v1/babies/**`, growth, vaccinations, health records, memories, AI conversations).

## 2. Backend Endpoints & Enforcement
- **Spring Security HTTP Chain**: `SecurityConfig` configures `.requestMatchers("/api/v1/admin/**").hasRole("ADMIN")`.
- **Method-Level Security**: `AdminController` enforces `@PreAuthorize("hasRole('ADMIN')")`.
- **Available Endpoints**:
  - `GET /api/v1/admin/overview` — Returns strictly aggregate counts (`totalUsers`, `parentAccounts`, `adminAccounts`, `totalCategories`, `activeRetailers`, `totalCuratedProducts`, `activeCuratedProducts`, `totalWishlistSaves`). Zero baby PHI or parent personal profiles are exposed.
  - `GET /api/v1/admin/audit-logs` — Returns the latest 50 administrative audit log records from `admin_audit_logs`.

## 3. Isolated Frontend Console
- **Route Guards (`RouteGuards.jsx`)**:
  - `AdminRoute`: Redirects unauthenticated visitors to `/login` and renders `403 Access Denied` for non-admin (`PARENT`) accounts.
  - `ProtectedRoute`: Redirects `ADMIN` users to `/admin` if they attempt to open parent healthcare routes (`/dashboard`, etc.).
  - `LoginPage` / `PublicOnlyRoute`: Automatically routes authenticated `ADMIN` users to `/admin` and `PARENT` users to `/dashboard`.
- **Dedicated Admin Layout (`AdminLayout.jsx`)**:
  - Topbar with `TinyWingsWordmark`, Admin Console badge, `ComfortButton`, and Sign Out button.
  - Sidebar navigation (`Platform Overview` `/admin`, `Audit Logs` `/admin/audit-logs`) and explicit Privacy Boundary notice.
- **Admin Pages**:
  - `AdminDashboardPage.jsx`: Displays aggregate platform metrics and role boundary controls.
  - `AdminAuditLogsPage.jsx`: Searchable/filterable table displaying administrative audit events.

## 4. Database Schema Additions (`V12__create_admin_and_catalog_tables.sql`)
- `admin_audit_logs`: Records `admin_user_id`, `action`, `entity_type`, `entity_id`, `summary`, and `created_at` with foreign key to `users (id)` and composite indexes.
- Foundation catalog schema (`product_categories`, `retailers`, `curated_products`, `wishlist_items`) and starter taxonomy/retailer rows are provisioned for Phase 10 without yet exposing `/store` frontend UI routes in Phase 9.
