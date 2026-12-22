package com.tiny_wings.vaccination.dto;

import com.tiny_wings.vaccination.VaccinationStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record VaccinationRequest(
        @NotBlank(message = "Vaccine name is required")
        @Size(min = 1, max = 150, message = "Vaccine name must be between 1 and 150 characters")
        String vaccineName,

        @Size(max = 80, message = "Dose label must not exceed 80 characters")
        String doseLabel,

        @NotNull(message = "Scheduled date is required")
        LocalDate scheduledDate,

        @PastOrPresent(message = "Administration date cannot be in the future")
        LocalDate administrationDate,

        VaccinationStatus status,

        @Size(max = 150, message = "Provider name must not exceed 150 characters")
        String provider,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
