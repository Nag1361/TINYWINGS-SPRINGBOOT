package com.tiny_wings.admin;

import java.time.Instant;

public record AdminAuditLogDto(
        Long id,
        Long adminUserId,
        String action,
        String entityType,
        Long entityId,
        String summary,
        Instant createdAt
) {}
