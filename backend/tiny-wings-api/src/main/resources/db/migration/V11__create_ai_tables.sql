CREATE TABLE ai_conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    include_baby_context BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_ai_conversations_parent FOREIGN KEY (parent_id) REFERENCES parents (id) ON DELETE CASCADE
);

CREATE INDEX idx_ai_conversations_parent_updated ON ai_conversations (parent_id, updated_at);

CREATE TABLE ai_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    role VARCHAR(24) NOT NULL,
    content TEXT NOT NULL,
    urgent_notice BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT fk_ai_messages_conversation FOREIGN KEY (conversation_id) REFERENCES ai_conversations (id) ON DELETE CASCADE
);

CREATE INDEX idx_ai_messages_conv_created ON ai_messages (conversation_id, created_at);
