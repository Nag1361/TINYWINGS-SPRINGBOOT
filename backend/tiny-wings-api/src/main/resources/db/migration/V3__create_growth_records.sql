CREATE TABLE growth_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    baby_id BIGINT NOT NULL,
    measurement_date DATE NOT NULL,
    weight_kg DECIMAL(5,2) NOT NULL,
    height_cm DECIMAL(5,2) NOT NULL,
    head_circumference_cm DECIMAL(5,2) NULL,
    notes TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_growth_records_baby FOREIGN KEY (baby_id) REFERENCES babies (id) ON DELETE CASCADE
);

CREATE INDEX idx_growth_records_baby_id ON growth_records (baby_id);
CREATE INDEX idx_growth_records_baby_date ON growth_records (baby_id, measurement_date);
