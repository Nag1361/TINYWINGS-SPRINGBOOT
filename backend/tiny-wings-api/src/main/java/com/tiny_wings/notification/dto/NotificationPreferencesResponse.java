package com.tiny_wings.notification.dto;

import com.tiny_wings.notification.NotificationPreference;

public record NotificationPreferencesResponse(
        boolean vaccinationRemindersEnabled,
        boolean appointmentRemindersEnabled,
        boolean milestoneRemindersEnabled,
        int reminderLeadDays
) {
    public static NotificationPreferencesResponse from(NotificationPreference pref) {
        return new NotificationPreferencesResponse(
                pref.isVaccinationRemindersEnabled(),
                pref.isAppointmentRemindersEnabled(),
                pref.isMilestoneRemindersEnabled(),
                pref.getReminderLeadDays()
        );
    }
}
