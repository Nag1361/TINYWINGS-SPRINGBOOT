package com.tiny_wings.catalog.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AddWishlistRequest(
        @NotNull Long productId,
        @Size(max = 300) String notes
) {}
