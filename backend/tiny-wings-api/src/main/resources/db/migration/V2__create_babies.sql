CREATE TABLE babies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    sex VARCHAR(32) NOT NULL DEFAULT 'PREFER_NOT_TO_SAY',
    birth_weight_kg DECIMAL(5,2) NULL,
    birth_height_cm DECIMAL(5,2) NULL,
    blood_group VARCHAR(10) NULL,
    photo_key VARCHAR(255) NULL,
    notes TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_babies_parent FOREIGN KEY (parent_id) REFERENCES parents (id) ON DELETE CASCADE
);

CREATE INDEX idx_babies_parent_id ON babies (parent_id);
CREATE INDEX idx_babies_dob ON babies (date_of_birth);
