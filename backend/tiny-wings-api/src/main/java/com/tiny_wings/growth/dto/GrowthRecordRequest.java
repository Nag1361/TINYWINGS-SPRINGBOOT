package com.tiny_wings.growth.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record GrowthRecordRequest(
        @NotNull(message = "Measurement date is required")
        @PastOrPresent(message = "Measurement date cannot be in the future")
        LocalDate measurementDate,

        @NotNull(message = "Weight in kg is required")
        @DecimalMin(value = "0.20", message = "Weight must be at least 0.20 kg")
        @DecimalMax(value = "60.00", message = "Weight must not exceed 60.00 kg")
        BigDecimal weightKg,

        @NotNull(message = "Height in cm is required")
        @DecimalMin(value = "15.00", message = "Height must be at least 15.00 cm")
        @DecimalMax(value = "180.00", message = "Height must not exceed 180.00 cm")
        BigDecimal heightCm,

        @DecimalMin(value = "15.00", message = "Head circumference must be at least 15.00 cm")
        @DecimalMax(value = "80.00", message = "Head circumference must not exceed 80.00 cm")
        BigDecimal headCircumferenceCm,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
