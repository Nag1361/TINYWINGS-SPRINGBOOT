package com.tiny_wings.admin;

import com.tiny_wings.security.SecurityUtils;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminAuditService {

    private final AdminAuditLogRepository auditLogRepository;

    public AdminAuditService(AdminAuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional
    public void record(String action, String entityType, Long entityId, String summary) {
        Long adminUserId = SecurityUtils.currentUserId();
        AdminAuditLog entry = new AdminAuditLog();
        entry.setAdminUserId(adminUserId);
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setSummary(summary.length() > 495 ? summary.substring(0, 495) : summary);
        auditLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public List<AdminAuditLogDto> listRecent() {
        return auditLogRepository.findTop50ByOrderByCreatedAtDescIdDesc().stream()
                .map(log -> new AdminAuditLogDto(
                        log.getId(),
                        log.getAdminUserId(),
                        log.getAction(),
                        log.getEntityType(),
                        log.getEntityId(),
                        log.getSummary(),
                        log.getCreatedAt()
                ))
                .toList();
    }
}
