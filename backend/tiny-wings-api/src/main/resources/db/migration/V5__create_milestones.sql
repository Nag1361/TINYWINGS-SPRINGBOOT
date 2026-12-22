CREATE TABLE milestones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    baby_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(40) NOT NULL,
    description TEXT NULL,
    target_date DATE NULL,
    achieved_date DATE NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PLANNED',
    notes TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_milestones_baby FOREIGN KEY (baby_id) REFERENCES babies (id) ON DELETE CASCADE
);

CREATE INDEX idx_milestones_baby_id ON milestones (baby_id);
CREATE INDEX idx_milestones_baby_category ON milestones (baby_id, category);
CREATE INDEX idx_milestones_baby_status ON milestones (baby_id, status);
