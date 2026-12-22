ALTER TABLE ai_conversations
    ADD COLUMN preferred_language VARCHAR(10) NOT NULL DEFAULT 'en';

ALTER TABLE ai_conversations
    ADD COLUMN selected_baby_id BIGINT NULL;

ALTER TABLE ai_conversations
    ADD CONSTRAINT fk_ai_conversations_baby
        FOREIGN KEY (selected_baby_id) REFERENCES babies (id) ON DELETE SET NULL;

ALTER TABLE ai_messages
    ADD COLUMN recommended_product_ids VARCHAR(255) NULL;
