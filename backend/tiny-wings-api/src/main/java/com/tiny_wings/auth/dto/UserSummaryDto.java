package com.tiny_wings.auth.dto;

public record UserSummaryDto(
        Long userId,
        Long parentId,
        String email,
        String fullName,
        String role,
        String preferredUnits,
        String timezone,
        boolean aiConsentGiven
) {}
