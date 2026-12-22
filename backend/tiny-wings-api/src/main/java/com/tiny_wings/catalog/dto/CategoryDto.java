package com.tiny_wings.catalog.dto;

public record CategoryDto(
        Long id,
        String slug,
        String name,
        String description,
        String ageStageTag,
        int displayOrder,
        boolean active
) {}
