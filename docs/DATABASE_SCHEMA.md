# Tiny Wings 2.0 — Database Schema

Last Updated: 2026-12-07  
Migration Engine: Flyway (`classpath:db/migration`)  
JPA Validation: `spring.jpa.hibernate.ddl-auto=validate`

## Compatibility Notes
- All migrations (`V1`–`V11`) use standard MySQL 8 DDL (`BIGINT AUTO_INCREMENT`, `DATETIME(6)`, `DECIMAL(5,2)`, `DECIMAL(6,2)`, `DATE`, `TEXT`, `BOOLEAN`, explicit foreign keys, unique constraints, and indexes) and pass schema validation under H2 `MODE=MySQL;DATABASE_TO_LOWER=TRUE`.
- Local MySQL 8 is listening on `localhost:3306`, but `.env` credentials are not configured and `mysql` CLI is absent on `PATH`; live MySQL 8 execution remains unexecuted until `.env` credentials are supplied.

---

## Entity-Relationship Diagram

```mermaid
erDiagram
  users ||--|| parents : "owns profile"
  users ||--o{ refresh_tokens : "issues"
  parents ||--o{ babies : "manages"
  parents ||--|| notification_preferences : "configures"
  parents ||--o{ notifications : "receives"
  parents ||--o{ ai_conversations : "starts"
  ai_conversations ||--o{ ai_messages : "contains"
  babies ||--o{ growth_records : "tracks"
  babies ||--o{ vaccinations : "schedules"
  babies ||--o{ milestones : "logs"
  babies ||--o{ activities : "records"
  babies ||--o{ health_records : "documents"
  babies ||--o{ appointments : "books"
  babies ||--o{ memories : "captures"
  babies ||--o{ notifications : "relates to"
```

---

## Flyway Migration History & Tables

1. **`V1__create_users_and_parents.sql`**
   - `users`: `id` (PK), `email` (unique), `password_hash`, `role`, `enabled`, `created_at`, `updated_at`
   - `parents`: `id` (PK), `user_id` (unique FK -> `users` `ON DELETE CASCADE`), `full_name`, `phone`, `relationship_to_child`, `preferred_units`, `timezone`, `ai_consent_given`, `created_at`, `updated_at`
   - `refresh_tokens`: `id` (PK), `user_id` (FK -> `users` `ON DELETE CASCADE`), `token_hash` (unique), `expires_at`, `revoked`, `created_at`; indexes: `idx_refresh_tokens_user_id`, `idx_refresh_tokens_expires_at`
2. **`V2__create_babies.sql`**
   - `babies`: `id` (PK), `parent_id` (FK -> `parents` `ON DELETE CASCADE`), `name`, `date_of_birth`, `sex`, `birth_weight_kg` (`DECIMAL(5,2)`), `birth_height_cm` (`DECIMAL(5,2)`), `blood_group`, `photo_key`, `notes`, `created_at`, `updated_at`; indexes: `parent_id`, `date_of_birth`
3. **`V3__create_growth_records.sql`**
   - `growth_records`: `id` (PK), `baby_id` (FK -> `babies` `ON DELETE CASCADE`), `measurement_date`, `weight_kg` (`DECIMAL(5,2)`), `height_cm` (`DECIMAL(5,2)`), `head_circumference_cm` (`DECIMAL(5,2)`), `notes`, `created_at`, `updated_at`; indexes: `baby_id`, `(baby_id, measurement_date)`
4. **`V4__create_vaccinations.sql`**
   - `vaccinations`: `id` (PK), `baby_id` (FK -> `babies` `ON DELETE CASCADE`), `vaccine_name`, `dose_label`, `scheduled_date`, `administration_date`, `status`, `provider`, `notes`, `created_at`, `updated_at`; indexes: `baby_id`, `(baby_id, status)`, `(baby_id, scheduled_date)`
5. **`V5__create_milestones.sql`**
   - `milestones`: `id` (PK), `baby_id` (FK -> `babies` `ON DELETE CASCADE`), `title`, `category`, `description`, `target_date`, `achieved_date`, `status`, `notes`, `created_at`, `updated_at`; indexes: `baby_id`, `(baby_id, category)`, `(baby_id, status)`
6. **`V6__create_activities.sql`**
   - `activities`: `id` (PK), `baby_id` (FK -> `babies` `ON DELETE CASCADE`), `activity_type`, `start_time`, `end_time`, `duration_minutes`, `feeding_quantity` (`DECIMAL(6,2)`), `feeding_unit`, `feeding_type`, `diaper_type`, `notes`, `created_at`, `updated_at`; indexes: `baby_id`, `(baby_id, start_time)`, `(baby_id, activity_type)`
7. **`V7__create_health_records.sql`**
   - `health_records`: `id` (PK), `baby_id` (FK -> `babies` `ON DELETE CASCADE`), `category`, `title`, `description`, `record_date`, `provider`, `medication_name`, `clinician_instructions`, `status`, `notes`, `created_at`, `updated_at`; indexes: `baby_id`, `(baby_id, category)`, `(baby_id, record_date)`
8. **`V8__create_appointments.sql`**
   - `appointments`: `id` (PK), `baby_id` (FK -> `babies` `ON DELETE CASCADE`), `doctor_name`, `specialty`, `clinic_name`, `location`, `appointment_time`, `reason`, `status`, `notes`, `created_at`, `updated_at`; indexes: `baby_id`, `(baby_id, appointment_time)`, `(baby_id, status)`
9. **`V9__create_memories.sql`**
   - `memories`: `id` (PK), `baby_id` (FK -> `babies` `ON DELETE CASCADE`), `title`, `description`, `memory_date`, `category`, `photo_key`, `created_at`, `updated_at`; indexes: `baby_id`, `(baby_id, memory_date)`, `(baby_id, category)`
10. **`V10__create_notifications.sql`**
    - `notification_preferences`: `id` (PK), `parent_id` (unique FK -> `parents` `ON DELETE CASCADE`), `vaccination_reminders_enabled`, `appointment_reminders_enabled`, `milestone_reminders_enabled`, `reminder_lead_days`, `created_at`, `updated_at`
    - `notifications`: `id` (PK), `parent_id` (FK -> `parents` `ON DELETE CASCADE`), `baby_id` (nullable FK -> `babies` `ON DELETE CASCADE`), `notification_type`, `title`, `message`, `reference_id`, `dedup_key`, `is_read`, `dismissed`, `read_at`, `created_at`; unique constraint `uk_notifications_parent_dedup (parent_id, dedup_key)`; indexes: `(parent_id, dismissed, is_read)`, `baby_id`
11. **`V11__create_ai_tables.sql`**
    - `ai_conversations`: `id` (PK), `parent_id` (FK -> `parents` `ON DELETE CASCADE`), `title`, `include_baby_context`, `created_at`, `updated_at`; index: `(parent_id, updated_at)`
    - `ai_messages`: `id` (PK), `conversation_id` (FK -> `ai_conversations` `ON DELETE CASCADE`), `role`, `content`, `urgent_notice`, `created_at`; index: `(conversation_id, created_at)`
