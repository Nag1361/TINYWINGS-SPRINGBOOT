package com.tiny_wings.health.dto;

import com.tiny_wings.health.HealthRecord;
import com.tiny_wings.health.HealthRecordCategory;
import com.tiny_wings.health.HealthRecordStatus;
import java.time.Instant;
import java.time.LocalDate;

public record HealthRecordResponse(
        Long id,
        Long babyId,
        HealthRecordCategory category,
        String title,
        String description,
        LocalDate recordDate,
        String provider,
        String medicationName,
        String clinicianInstructions,
        HealthRecordStatus status,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static HealthRecordResponse from(HealthRecord r) {
        return new HealthRecordResponse(
                r.getId(),
                r.getBaby().getId(),
                r.getCategory(),
                r.getTitle(),
                r.getDescription(),
                r.getRecordDate(),
                r.getProvider(),
                r.getMedicationName(),
                r.getClinicianInstructions(),
                r.getStatus(),
                r.getNotes(),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }
}
