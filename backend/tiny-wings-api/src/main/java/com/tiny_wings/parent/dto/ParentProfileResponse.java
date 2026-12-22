package com.tiny_wings.parent.dto;

import com.tiny_wings.parent.Parent;
import java.time.Instant;

public record ParentProfileResponse(
        Long id,
        Long userId,
        String email,
        String fullName,
        String phone,
        String relationshipToChild,
        String preferredUnits,
        String timezone,
        boolean aiConsentGiven,
        Instant createdAt,
        Instant updatedAt
) {
    public static ParentProfileResponse from(Parent parent) {
        return new ParentProfileResponse(
                parent.getId(),
                parent.getUser().getId(),
                parent.getUser().getEmail(),
                parent.getFullName(),
                parent.getPhone(),
                parent.getRelationshipToChild(),
                parent.getPreferredUnits(),
                parent.getTimezone(),
                parent.isAiConsentGiven(),
                parent.getCreatedAt(),
                parent.getUpdatedAt()
        );
    }
}
