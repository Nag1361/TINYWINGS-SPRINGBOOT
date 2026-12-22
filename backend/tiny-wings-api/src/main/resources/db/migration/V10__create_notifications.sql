CREATE TABLE notification_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NOT NULL,
    vaccination_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    appointment_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    milestone_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    reminder_lead_days INT NOT NULL DEFAULT 3,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_notif_prefs_parent UNIQUE (parent_id),
    CONSTRAINT fk_notif_prefs_parent FOREIGN KEY (parent_id) REFERENCES parents (id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NOT NULL,
    baby_id BIGINT NULL,
    notification_type VARCHAR(48) NOT NULL,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    reference_id BIGINT NULL,
    dedup_key VARCHAR(160) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    dismissed BOOLEAN NOT NULL DEFAULT FALSE,
    read_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT uk_notifications_parent_dedup UNIQUE (parent_id, dedup_key),
    CONSTRAINT fk_notifications_parent FOREIGN KEY (parent_id) REFERENCES parents (id) ON DELETE CASCADE,
    CONSTRAINT fk_notifications_baby FOREIGN KEY (baby_id) REFERENCES babies (id) ON DELETE CASCADE
);

CREATE INDEX idx_notifications_parent_read ON notifications (parent_id, dismissed, is_read);
CREATE INDEX idx_notifications_baby_id ON notifications (baby_id);
