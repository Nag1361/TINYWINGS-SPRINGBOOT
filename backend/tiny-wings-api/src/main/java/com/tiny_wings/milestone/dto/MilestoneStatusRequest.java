package com.tiny_wings.milestone.dto;

import com.tiny_wings.milestone.MilestoneStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record MilestoneStatusRequest(
        @NotNull(message = "Status is required")
        MilestoneStatus status,

        @PastOrPresent(message = "Achieved date cannot be in the future")
        LocalDate achievedDate,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
