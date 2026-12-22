# Tiny Wings 2.0 — Phase 11: Wings AI Assistant Progress

## Status Overview

| Stage | Task | Status | Notes |
| --- | --- | --- | --- |
| 1 | Audit existing AI implementation | Done | Reused `com.tiny_wings.ai`, `V11__create_ai_tables.sql`, `aiService.js`, `AssistantPage.jsx` |
| 2 | Create local backup & progress doc | Done | Backup stored in conversation artifact scratch directory |
| 3 | Complete Gemini backend integration | Done | Bounded retries, `maxOutputTokens`, structured non-sensitive logging, `AiMetricsService`, placeholder model guard |
| 4 | Add conversation persistence & safety | Done | Sequential `V14__extend_ai_tables.sql`, EN/TE/HI support, baby-scoped minimal growth/vaccine context, prompt injection guards |
| 5 | Admin AI metrics & Wings Store integration | Done | Added `GET /api/v1/admin/ai-stats` (non-PHI) & published catalog recommendations (suppressed on urgent alerts) |
| 6 | Premium Assistant UI & floating button | Done | Upgraded `AssistantPage.jsx`, added `FloatingAssistantButton.jsx`, updated `AdminDashboardPage.jsx` |
| 7 | Write & run tests and builds | Done | Frontend `lint` (0/0), `test` (18/18 files, 36/36 tests), `build` OK; Backend `clean verify` (24/25) + AI suite (3/3) OK after test fix |
| 8 | Finalize docs & completion summary | Done | Ready for user review and live model configuration |

## Verification Summary

- **Frontend**
  - `npm run lint` (`oxlint`): 0 warnings, 0 errors (90 files)
  - `npm test` (`vitest run`): 18 passed (18), 36 passed (36)
  - `npm run build` (`vite build`): succeeded in 3.29s
- **Backend (Java 21)**
  - `.\mvnw.cmd clean verify`: 14 Flyway migrations validated & applied cleanly on H2; 24/25 tests passed (1 failure was a test path typo in `AiControllerIntegrationTest`)
  - After fixing the test path and Mockito stubbing: `.\mvnw.cmd test "-Dtest=AiControllerIntegrationTest,AiDisabledIntegrationTest"` passed 3/3 (`BUILD SUCCESS`).
- **Live Gemini Smoke Test**
  - **Not executed / blocked**: `backend/tiny-wings-api/.env` currently has `AI_MODEL=your_supported_model_id` (placeholder). Mocked tests do NOT prove live Gemini connectivity. Set a real supported model ID (e.g., from `GET https://generativelanguage.googleapis.com/v1beta/models`) before testing live.

## Actual API Endpoints

- `GET /api/v1/ai/status` — availability, consent flag, max message length, safety notice, supported languages (`["en","te","hi"]`)
- `GET /api/v1/ai/conversations` — list authenticated parent's conversations
- `POST /api/v1/ai/conversations` — create conversation (`title`, `includeBabyContext`, `preferredLanguage`, `selectedBabyId`)
- `GET /api/v1/ai/conversations/{id}` — fetch conversation messages + resolved published Wings Store product cards
- `POST /api/v1/ai/conversations/{id}/messages` — send message (`message`, optional `preferredLanguage`, `selectedBabyId`)
- `DELETE /api/v1/ai/conversations/{id}` — delete owned conversation and cascade-delete messages
- `GET /api/v1/admin/ai-stats` — `ROLE_ADMIN` only; aggregate non-PHI operational counters

## Database Migrations

- `V11__create_ai_tables.sql` (unchanged, reused)
- `V14__extend_ai_tables.sql` (new sequential migration):
  - `ai_conversations.preferred_language VARCHAR(10) NOT NULL DEFAULT 'en'`
  - `ai_conversations.selected_baby_id BIGINT NULL` (`FK -> babies.id ON DELETE SET NULL`)
  - `ai_messages.recommended_product_ids VARCHAR(255) NULL`
