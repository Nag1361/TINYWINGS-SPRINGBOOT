package com.tiny_wings.milestone.dto;

import com.tiny_wings.milestone.MilestoneCategory;
import com.tiny_wings.milestone.MilestoneStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record MilestoneRequest(
        @NotBlank(message = "Milestone title is required") @Size(min = 1, max = 150, message = "Milestone title must be between 1 and 150 characters") String title,

        @NotNull(message = "Milestone category is required") MilestoneCategory category,

        @Size(max = 2000, message = "Description must not exceed 2000 characters") String description,

        LocalDate targetDate,

        @PastOrPresent(message = "Achieved date cannot be in the future") LocalDate achievedDate,

        MilestoneStatus status,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters") String notes) {
}
