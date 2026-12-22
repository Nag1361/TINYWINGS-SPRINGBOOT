package com.tiny_wings.activity.dto;

import com.tiny_wings.activity.ActivityRecord;
import com.tiny_wings.activity.ActivityType;
import com.tiny_wings.activity.DiaperType;
import com.tiny_wings.activity.FeedingType;
import com.tiny_wings.activity.FeedingUnit;
import java.math.BigDecimal;
import java.time.Instant;

public record ActivityResponse(
        Long id,
        Long babyId,
        ActivityType activityType,
        Instant startTime,
        Instant endTime,
        Integer durationMinutes,
        BigDecimal feedingQuantity,
        FeedingUnit feedingUnit,
        FeedingType feedingType,
        DiaperType diaperType,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static ActivityResponse from(ActivityRecord record) {
        return new ActivityResponse(
                record.getId(),
                record.getBaby().getId(),
                record.getActivityType(),
                record.getStartTime(),
                record.getEndTime(),
                record.getDurationMinutes(),
                record.getFeedingQuantity(),
                record.getFeedingUnit(),
                record.getFeedingType(),
                record.getDiaperType(),
                record.getNotes(),
                record.getCreatedAt(),
                record.getUpdatedAt()
        );
    }
}
