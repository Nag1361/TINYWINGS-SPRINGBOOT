package com.tiny_wings.catalog.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RetailerUpdateRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 500) String allowedDomains,
        @NotBlank @Size(max = 500) String affiliateDisclosure,
        boolean enabled
) {}
