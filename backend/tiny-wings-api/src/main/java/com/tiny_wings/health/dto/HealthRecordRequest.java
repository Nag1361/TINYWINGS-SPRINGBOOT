package com.tiny_wings.health.dto;

import com.tiny_wings.health.HealthRecordCategory;
import com.tiny_wings.health.HealthRecordStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record HealthRecordRequest(
        @NotNull(message = "Record category is required")
        HealthRecordCategory category,

        @NotBlank(message = "Title is required")
        @Size(min = 1, max = 150, message = "Title must be between 1 and 150 characters")
        String title,

        @Size(max = 4000, message = "Description must not exceed 4000 characters")
        String description,

        @NotNull(message = "Record date is required")
        @PastOrPresent(message = "Record date cannot be in the future")
        LocalDate recordDate,

        @Size(max = 150, message = "Provider name must not exceed 150 characters")
        String provider,

        @Size(max = 150, message = "Medication name must not exceed 150 characters")
        String medicationName,

        @Size(max = 2000, message = "Clinician instructions must not exceed 2000 characters")
        String clinicianInstructions,

        HealthRecordStatus status,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
