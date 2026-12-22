package com.tiny_wings.catalog.dto;

import java.time.Instant;

public record ProductDto(
        Long id,
        String slug,
        String title,
        String brandName,
        String ageStageTag,
        String summary,
        String safetyNotes,
        String editorialBadge,
        String externalUrl,
        boolean affiliateTagged,
        boolean featured,
        boolean active,
        Long categoryId,
        String categorySlug,
        String categoryName,
        Long retailerId,
        String retailerCode,
        String retailerName,
        String retailerDisclosure,
        Instant updatedAt
) {}
