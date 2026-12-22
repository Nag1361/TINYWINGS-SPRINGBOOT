CREATE TABLE health_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    baby_id BIGINT NOT NULL,
    category VARCHAR(32) NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NULL,
    record_date DATE NOT NULL,
    provider VARCHAR(150) NULL,
    medication_name VARCHAR(150) NULL,
    clinician_instructions TEXT NULL,
    status VARCHAR(32) NULL,
    notes TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_health_records_baby FOREIGN KEY (baby_id) REFERENCES babies (id) ON DELETE CASCADE
);

CREATE INDEX idx_health_records_baby_id ON health_records (baby_id);
CREATE INDEX idx_health_records_baby_cat ON health_records (baby_id, category);
CREATE INDEX idx_health_records_baby_date ON health_records (baby_id, record_date);
