# Tiny Wings 2.0 — API Documentation (Phases 0–5)

Base URL: `/api/v1`  
Response Envelope: `ApiResponse<T>` (`{ success, message, data, errors, timestamp }`)  
Authentication: `Authorization: Bearer <accessToken>` + `HttpOnly` refresh cookie (`tw_refresh_token` scoped to `/api/v1/auth`).

All `/api/v1/babies/**` and `/api/v1/dashboard/**` endpoints enforce JWT authentication and strict parent ownership of `babyId` (returning `404` when `babyId` or child record does not belong to the authenticated parent).

---

## Health & Authentication
- `GET /api/v1/health` (Public)
- `POST /api/v1/auth/register` (Public)
- `POST /api/v1/auth/login` (Public)
- `POST /api/v1/auth/refresh` (Cookie + Origin check)
- `POST /api/v1/auth/logout` (Cookie + Origin check)
- `GET /api/v1/auth/me`
- `POST /api/v1/auth/change-password`

## Parent Profile
- `GET /api/v1/parents/profile`
- `PUT /api/v1/parents/profile`

## Baby Management
- `GET /api/v1/babies`
- `POST /api/v1/babies`
- `GET /api/v1/babies/{babyId}`
- `PUT /api/v1/babies/{babyId}`
- `DELETE /api/v1/babies/{babyId}`
- `POST /api/v1/babies/{babyId}/photo`
- `GET /api/v1/babies/{babyId}/photo`
- `DELETE /api/v1/babies/{babyId}/photo`

## Growth Tracking & Aggregated Dashboard
- `GET /api/v1/babies/{babyId}/growth` (`?from=&to=`)
- `POST /api/v1/babies/{babyId}/growth`
- `PUT /api/v1/babies/{babyId}/growth/{recordId}`
- `DELETE /api/v1/babies/{babyId}/growth/{recordId}`
- `GET /api/v1/babies/{babyId}/growth/summary`
- `GET /api/v1/dashboard/{babyId}` — Bounded aggregates & top-N lists across Growth, Vaccinations, Milestones, Today's Activities, Appointments, and Health Records

## Phase 4A — Vaccinations
- `GET /api/v1/babies/{babyId}/vaccinations` (`?status=&search=`, effective `OVERDUE` derived from scheduled date & completion state)
- `POST /api/v1/babies/{babyId}/vaccinations`
- `GET /api/v1/babies/{babyId}/vaccinations/{id}`
- `PUT /api/v1/babies/{babyId}/vaccinations/{id}`
- `PATCH /api/v1/babies/{babyId}/vaccinations/{id}/status`
- `DELETE /api/v1/babies/{babyId}/vaccinations/{id}`
- `GET /api/v1/babies/{babyId}/vaccinations/summary`

## Phase 4B — Developmental Milestones
- `GET /api/v1/babies/{babyId}/milestones` (`?category=&status=`)
- `POST /api/v1/babies/{babyId}/milestones`
- `GET /api/v1/babies/{babyId}/milestones/{id}`
- `PUT /api/v1/babies/{babyId}/milestones/{id}`
- `PATCH /api/v1/babies/{babyId}/milestones/{id}/status`
- `DELETE /api/v1/babies/{babyId}/milestones/{id}`
- `GET /api/v1/babies/{babyId}/milestones/summary`

## Phase 4C — Daily Activities
- `GET /api/v1/babies/{babyId}/activities` (`?from=&to=&type=`, date filters resolved in parent timezone)
- `POST /api/v1/babies/{babyId}/activities`
- `GET /api/v1/babies/{babyId}/activities/{id}`
- `PUT /api/v1/babies/{babyId}/activities/{id}`
- `DELETE /api/v1/babies/{babyId}/activities/{id}`
- `GET /api/v1/babies/{babyId}/activities/summary` (`?date=`, daily summary + 7-day breakdown)

## Phase 4D — Health Records
- `GET /api/v1/babies/{babyId}/health-records` (`?category=&from=&to=&search=`)
- `POST /api/v1/babies/{babyId}/health-records`
- `GET /api/v1/babies/{babyId}/health-records/{id}`
- `PUT /api/v1/babies/{babyId}/health-records/{id}`
- `DELETE /api/v1/babies/{babyId}/health-records/{id}`

## Phase 4E — Doctor Appointments
- `GET /api/v1/babies/{babyId}/appointments` (`?status=&search=`)
- `POST /api/v1/babies/{babyId}/appointments`
- `GET /api/v1/babies/{babyId}/appointments/{id}`
- `PUT /api/v1/babies/{babyId}/appointments/{id}`
- `PATCH /api/v1/babies/{babyId}/appointments/{id}/status` (supports `SCHEDULED`, `COMPLETED`, `CANCELLED`, `RESCHEDULED` with new `appointmentTime`)
- `DELETE /api/v1/babies/{babyId}/appointments/{id}`
- `GET /api/v1/babies/{babyId}/appointments/upcoming`

## Phase 5A — Baby Memories & Private Photo Storage
- `GET /api/v1/babies/{babyId}/memories` (`?category=&sort=asc|desc`)
- `POST /api/v1/babies/{babyId}/memories`
- `GET /api/v1/babies/{babyId}/memories/{id}`
- `PUT /api/v1/babies/{babyId}/memories/{id}`
- `DELETE /api/v1/babies/{babyId}/memories/{id}`
- `POST /api/v1/babies/{babyId}/memories/{id}/image` (multipart `file`; validates extension, MIME type, magic bytes, dimensions, path traversal; JPEG/PNG/WebP up to `app.storage.max-file-bytes`)
- `GET /api/v1/babies/{babyId}/memories/{id}/image` (authenticated private image streaming)
- `DELETE /api/v1/babies/{babyId}/memories/{id}/image`

## Phase 5B — Notifications & Reminders
- `GET /api/v1/notifications` (`?unreadOnly=true|false`) — synchronizes idempotent reminders from due/overdue vaccinations, upcoming appointments, and planned milestones
- `GET /api/v1/notifications/unread-count`
- `PATCH /api/v1/notifications/{id}/read`
- `PATCH /api/v1/notifications/read-all`
- `DELETE /api/v1/notifications/{id}`
- `GET /api/v1/notifications/preferences`
- `PUT /api/v1/notifications/preferences`

## Phase 5C — Reports & Analytics
- `GET /api/v1/babies/{babyId}/reports/overview` (`?from=&to=`)
- `GET /api/v1/babies/{babyId}/reports/growth` (`?from=&to=`)
- `GET /api/v1/babies/{babyId}/reports/vaccinations` (`?from=&to=`)
- `GET /api/v1/babies/{babyId}/reports/activities` (`?from=&to=`)
- `GET /api/v1/babies/{babyId}/reports/milestones` (`?from=&to=`)
- `GET /api/v1/babies/{babyId}/reports/comprehensive` (`?from=&to=`)
- `GET /api/v1/babies/{babyId}/reports/export/csv` (`?type=overview|growth|vaccinations|activities|milestones|comprehensive&from=&to=`, sanitized against spreadsheet formula injection)

## Phase 5D — Wings Assistant (Configurable AI Parenting Guide)
- `GET /api/v1/ai/status` — reports `configured`, `aiConsentGiven`, `maxMessageLength`, `safetyNotice`
- `GET /api/v1/ai/conversations`
- `POST /api/v1/ai/conversations` (optional `title`, `includeBabyContext`; returns `503` when unconfigured, `400` if context requested without AI consent)
- `GET /api/v1/ai/conversations/{id}`
- `POST /api/v1/ai/conversations/{id}/messages` (`429` rate limit, `503` when unconfigured/unavailable, `urgentNotice` detection; shares only non-identifying child age stage when opted in)
- `DELETE /api/v1/ai/conversations/{id}`

## Phase 5E — Account Settings & Privacy
- `GET /api/v1/settings/preferences`
- `PUT /api/v1/settings/preferences` (preferred units, timezone, AI consent, reminder toggles & lead days)
- `GET /api/v1/settings/export-data` (structured parent-scoped JSON export excluding password hashes, refresh tokens, and internal storage keys)
- `DELETE /api/v1/settings/account` (requires `currentPassword` + `"DELETE MY ACCOUNT"` confirmation; revokes refresh tokens, clears `tw_refresh_token` cookie, deletes account + cascades child data, removes uploaded image files)
