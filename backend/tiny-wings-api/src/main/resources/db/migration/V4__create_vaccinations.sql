CREATE TABLE vaccinations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    baby_id BIGINT NOT NULL,
    vaccine_name VARCHAR(150) NOT NULL,
    dose_label VARCHAR(80) NULL,
    scheduled_date DATE NOT NULL,
    administration_date DATE NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
    provider VARCHAR(150) NULL,
    notes TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_vaccinations_baby FOREIGN KEY (baby_id) REFERENCES babies (id) ON DELETE CASCADE
);

CREATE INDEX idx_vaccinations_baby_id ON vaccinations (baby_id);
CREATE INDEX idx_vaccinations_baby_status ON vaccinations (baby_id, status);
CREATE INDEX idx_vaccinations_baby_sched_date ON vaccinations (baby_id, scheduled_date);
