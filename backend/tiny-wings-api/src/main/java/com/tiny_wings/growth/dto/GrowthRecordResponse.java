package com.tiny_wings.growth.dto;

import com.tiny_wings.growth.GrowthRecord;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record GrowthRecordResponse(
        Long id,
        Long babyId,
        LocalDate measurementDate,
        BigDecimal weightKg,
        BigDecimal heightCm,
        BigDecimal headCircumferenceCm,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static GrowthRecordResponse from(GrowthRecord record) {
        return new GrowthRecordResponse(
                record.getId(),
                record.getBaby().getId(),
                record.getMeasurementDate(),
                record.getWeightKg(),
                record.getHeightCm(),
                record.getHeadCircumferenceCm(),
                record.getNotes(),
                record.getCreatedAt(),
                record.getUpdatedAt()
        );
    }
}
