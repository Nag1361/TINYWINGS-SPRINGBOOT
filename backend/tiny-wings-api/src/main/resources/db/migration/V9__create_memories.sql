CREATE TABLE memories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    baby_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NULL,
    memory_date DATE NOT NULL,
    category VARCHAR(40) NOT NULL,
    photo_key VARCHAR(255) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_memories_baby FOREIGN KEY (baby_id) REFERENCES babies (id) ON DELETE CASCADE
);

CREATE INDEX idx_memories_baby_id ON memories (baby_id);
CREATE INDEX idx_memories_baby_date ON memories (baby_id, memory_date);
CREATE INDEX idx_memories_baby_cat ON memories (baby_id, category);
