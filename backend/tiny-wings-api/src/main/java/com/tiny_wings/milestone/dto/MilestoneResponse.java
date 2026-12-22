package com.tiny_wings.milestone.dto;

import com.tiny_wings.milestone.Milestone;
import com.tiny_wings.milestone.MilestoneCategory;
import com.tiny_wings.milestone.MilestoneStatus;
import java.time.Instant;
import java.time.LocalDate;

public record MilestoneResponse(
        Long id,
        Long babyId,
        String title,
        MilestoneCategory category,
        String description,
        LocalDate targetDate,
        LocalDate achievedDate,
        MilestoneStatus status,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static MilestoneResponse from(Milestone m) {
        return new MilestoneResponse(
                m.getId(),
                m.getBaby().getId(),
                m.getTitle(),
                m.getCategory(),
                m.getDescription(),
                m.getTargetDate(),
                m.getAchievedDate(),
                m.getStatus(),
                m.getNotes(),
                m.getCreatedAt(),
                m.getUpdatedAt()
        );
    }
}
