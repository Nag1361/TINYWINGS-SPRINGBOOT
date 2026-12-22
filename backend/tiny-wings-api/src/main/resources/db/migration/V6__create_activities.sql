CREATE TABLE activities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    baby_id BIGINT NOT NULL,
    activity_type VARCHAR(32) NOT NULL,
    start_time DATETIME(6) NOT NULL,
    end_time DATETIME(6) NULL,
    duration_minutes INT NULL,
    feeding_quantity DECIMAL(6,2) NULL,
    feeding_unit VARCHAR(20) NULL,
    feeding_type VARCHAR(32) NULL,
    diaper_type VARCHAR(32) NULL,
    notes TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_activities_baby FOREIGN KEY (baby_id) REFERENCES babies (id) ON DELETE CASCADE
);

CREATE INDEX idx_activities_baby_id ON activities (baby_id);
CREATE INDEX idx_activities_baby_start ON activities (baby_id, start_time);
CREATE INDEX idx_activities_baby_type ON activities (baby_id, activity_type);
