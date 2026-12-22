# Tiny Wings 3.0 — Phase 7 Read-Only Audit of Admin Roles, Endpoints & Pages

Last Updated: 2026-12-08

This audit is strictly **read-only** to establish readiness boundaries before any future e-commerce or admin implementation.

## 1. Existing Roles & Authorities
- **`com.tiny_wings.user.UserRole`**: Defines `PARENT` and `ADMIN`.
- **`com.tiny_wings.security.AuthenticatedUser`**: Maps `user.getRole()` to Spring Security authority `ROLE_<ROLE_NAME>` (`ROLE_PARENT`, `ROLE_ADMIN`).
- **`com.tiny_wings.security.JwtService`**: Stores `"role"` claim in access tokens (`UserSummaryDto` returns `role` to the frontend).
- **`com.tiny_wings.security.CustomUserDetailsService`**: Loads `ParentRepository.findByUserEmailWithUser(email)` — requires a matching `parents` row for login.
- **`com.tiny_wings.auth.AuthService.register(...)`**: Always assigns `UserRole.PARENT` on public self-registration.

## 2. Existing Admin Endpoints & Method Guards
- `@EnableMethodSecurity` is enabled on `com.tiny_wings.config.SecurityConfig`.
- **Zero** `@PreAuthorize`, `@Secured`, `hasRole('ADMIN')`, or `/api/v1/admin/**` routes currently exist across `backend/tiny-wings-api/src/main/java`.
- All current domain endpoints (`/api/v1/babies/**`, `/dashboard/**`, `/notifications/**`, `/ai/**`, `/settings/**`, `/parents/**`) derive `parentId` from `SecurityUtils.currentParentId()` and enforce strict parent-only ownership.

## 3. Existing Frontend Admin Pages & Route Guards
- **`frontend/src/components/RouteGuards.jsx`**: Only implements `ProtectedRoute` (`isAuthenticated`) and `PublicOnlyRoute`.
- **`frontend/src/App.jsx`**: No `/admin/*` or `/shop/*` / `/store/*` routes exist.
- **`frontend/src/components/AppShell.jsx`**: Only displays parent-care navigation items.

## 4. Architectural Readiness Recommendations (For Future Implementation Only)
1. Future admin routes (`/api/v1/admin/**`) should require explicit `hasRole("ADMIN")` rules in `SecurityConfig` and `@PreAuthorize("hasRole('ADMIN')")` guards, never reusing parent ownership endpoints.
2. Future admin authentication should support users without a `parents` row (or provision distinct admin profiles) so `CustomUserDetailsService` and `AuthService.login` do not fail on missing `parents` records.
3. Reusable UI primitives introduced in Phase 7 (`DataTable`, `FilterToolbar`, `DrawerPanel`, `TabNav`, `MetricTile`, `SkeletonCard`, `SkeletonTable`, `CardSurface`) are decoupled from clinical logic so future e-commerce catalog/order views and admin management consoles can adopt them cleanly.
