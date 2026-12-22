package com.tiny_wings.catalog.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProductUpsertRequest(
        @NotNull Long categoryId,
        @NotNull Long retailerId,
        @Size(max = 140) String slug,
        @NotBlank @Size(max = 180) String title,
        @Size(max = 120) String brandName,
        @NotBlank @Size(max = 40) String ageStageTag,
        @NotBlank @Size(max = 600) String summary,
        @Size(max = 500) String safetyNotes,
        @Size(max = 80) String editorialBadge,
        @NotBlank @Size(max = 1000) String externalUrl,
        boolean affiliateTagged,
        boolean featured,
        boolean active
) {}
