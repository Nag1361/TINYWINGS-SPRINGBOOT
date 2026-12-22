package com.tiny_wings.vaccination.dto;

import com.tiny_wings.vaccination.VaccinationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record VaccinationStatusRequest(
        @NotNull(message = "Status is required")
        VaccinationStatus status,

        @PastOrPresent(message = "Administration date cannot be in the future")
        LocalDate administrationDate,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
