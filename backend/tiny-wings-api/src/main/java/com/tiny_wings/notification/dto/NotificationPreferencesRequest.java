package com.tiny_wings.notification.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record NotificationPreferencesRequest(
        boolean vaccinationRemindersEnabled,
        boolean appointmentRemindersEnabled,
        boolean milestoneRemindersEnabled,

        @Min(value = 0, message = "Lead days cannot be negative")
        @Max(value = 30, message = "Lead days must not exceed 30")
        int reminderLeadDays
) {}
