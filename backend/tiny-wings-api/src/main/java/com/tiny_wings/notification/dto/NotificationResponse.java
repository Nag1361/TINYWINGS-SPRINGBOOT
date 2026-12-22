package com.tiny_wings.notification.dto;

import com.tiny_wings.notification.Notification;
import com.tiny_wings.notification.NotificationType;
import java.time.Instant;

public record NotificationResponse(
        Long id,
        Long babyId,
        String babyName,
        NotificationType type,
        String title,
        String message,
        Long referenceId,
        boolean read,
        Instant readAt,
        Instant createdAt
) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getBaby() != null ? n.getBaby().getId() : null,
                n.getBaby() != null ? n.getBaby().getName() : null,
                n.getNotificationType(),
                n.getTitle(),
                n.getMessage(),
                n.getReferenceId(),
                n.isRead(),
                n.getReadAt(),
                n.getCreatedAt()
        );
    }
}
