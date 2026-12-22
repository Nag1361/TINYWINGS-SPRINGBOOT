package com.tiny_wings.memory.dto;

import com.tiny_wings.memory.MemoryCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record MemoryRequest(
        @NotBlank(message = "Memory title is required")
        @Size(min = 1, max = 150, message = "Title must be between 1 and 150 characters")
        String title,

        @Size(max = 3000, message = "Description must not exceed 3000 characters")
        String description,

        @NotNull(message = "Memory date is required")
        @PastOrPresent(message = "Memory date cannot be in the future")
        LocalDate memoryDate,

        @NotNull(message = "Category is required")
        MemoryCategory category
) {}
