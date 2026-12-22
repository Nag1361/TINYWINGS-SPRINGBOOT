package com.tiny_wings.catalog.dto;

public record RetailerDto(
        Long id,
        String code,
        String name,
        String allowedDomains,
        String affiliateDisclosure,
        boolean enabled
) {}
