package com.tiny_wings.catalog.dto;

import java.time.Instant;

public record WishlistItemDto(
        Long id,
        Long productId,
        String notes,
        Instant savedAt,
        ProductDto product
) {}
