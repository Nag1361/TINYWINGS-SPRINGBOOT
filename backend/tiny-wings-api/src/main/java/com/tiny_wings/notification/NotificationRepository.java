package com.tiny_wings.notification;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByParentIdAndDismissedFalseOrderByCreatedAtDesc(Long parentId);

    List<Notification> findByParentIdAndDismissedFalseAndReadFalseOrderByCreatedAtDesc(Long parentId);

    long countByParentIdAndDismissedFalseAndReadFalse(Long parentId);

    Optional<Notification> findByIdAndParentIdAndDismissedFalse(Long id, Long parentId);

    Optional<Notification> findByParentIdAndDedupKey(Long parentId, String dedupKey);

    List<Notification> findByParentIdAndNotificationTypeInAndDismissedFalse(
            Long parentId,
            List<NotificationType> types
    );

    @Modifying
    @Query("UPDATE Notification n SET n.read = true, n.readAt = :now WHERE n.parent.id = :parentId AND n.dismissed = false AND n.read = false")
    int markAllReadByParentId(@Param("parentId") Long parentId, @Param("now") Instant now);
}
