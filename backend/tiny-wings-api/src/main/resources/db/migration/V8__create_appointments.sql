CREATE TABLE appointments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    baby_id BIGINT NOT NULL,
    doctor_name VARCHAR(150) NOT NULL,
    specialty VARCHAR(120) NULL,
    clinic_name VARCHAR(150) NULL,
    location VARCHAR(255) NULL,
    appointment_time DATETIME(6) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
    notes TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_appointments_baby FOREIGN KEY (baby_id) REFERENCES babies (id) ON DELETE CASCADE
);

CREATE INDEX idx_appointments_baby_id ON appointments (baby_id);
CREATE INDEX idx_appointments_baby_time ON appointments (baby_id, appointment_time);
CREATE INDEX idx_appointments_baby_status ON appointments (baby_id, status);
