package com.tiny_wings.baby.dto;

import com.tiny_wings.baby.BabySex;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record BabyRequest(
        @NotBlank(message = "Baby name is required")
        @Size(min = 1, max = 100, message = "Baby name must be between 1 and 100 characters")
        String name,

        @NotNull(message = "Date of birth is required")
        @PastOrPresent(message = "Date of birth cannot be in the future")
        LocalDate dateOfBirth,

        BabySex sex,

        @DecimalMin(value = "0.20", message = "Birth weight must be at least 0.20 kg")
        @DecimalMax(value = "15.00", message = "Birth weight must not exceed 15.00 kg")
        BigDecimal birthWeightKg,

        @DecimalMin(value = "15.00", message = "Birth height must be at least 15.00 cm")
        @DecimalMax(value = "120.00", message = "Birth height must not exceed 120.00 cm")
        BigDecimal birthHeightCm,

        @Size(max = 10, message = "Blood group must not exceed 10 characters")
        String bloodGroup,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
