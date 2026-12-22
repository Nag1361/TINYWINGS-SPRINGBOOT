package com.tiny_wings.activity.dto;

import com.tiny_wings.activity.ActivityType;
import com.tiny_wings.activity.DiaperType;
import com.tiny_wings.activity.FeedingType;
import com.tiny_wings.activity.FeedingUnit;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;

public record ActivityRequest(
        @NotNull(message = "Activity type is required")
        ActivityType activityType,

        @NotNull(message = "Start timestamp is required")
        Instant startTime,

        Instant endTime,

        @Min(value = 0, message = "Duration cannot be negative")
        @Max(value = 1440, message = "Duration cannot exceed 1440 minutes")
        Integer durationMinutes,

        @DecimalMin(value = "0.01", message = "Feeding quantity must be positive")
        @DecimalMax(value = "2000.00", message = "Feeding quantity is out of range")
        BigDecimal feedingQuantity,

        FeedingUnit feedingUnit,

        FeedingType feedingType,

        DiaperType diaperType,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
