package com.tiny_wings.settings.dto;

import com.tiny_wings.activity.dto.ActivityResponse;
import com.tiny_wings.ai.dto.AiDtos.AiConversationDetailResponse;
import com.tiny_wings.appointment.dto.AppointmentResponse;
import com.tiny_wings.baby.dto.BabyResponse;
import com.tiny_wings.growth.dto.GrowthRecordResponse;
import com.tiny_wings.health.dto.HealthRecordResponse;
import com.tiny_wings.memory.dto.MemoryResponse;
import com.tiny_wings.milestone.dto.MilestoneResponse;
import com.tiny_wings.notification.dto.NotificationResponse;
import com.tiny_wings.parent.dto.ParentProfileResponse;
import com.tiny_wings.vaccination.dto.VaccinationResponse;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class SettingsDtos {

    private SettingsDtos() {
    }

    public record SettingsPreferencesResponse(
            String preferredUnits,
            String timezone,
            boolean aiConsentGiven,
            boolean vaccinationRemindersEnabled,
            boolean appointmentRemindersEnabled,
            boolean milestoneRemindersEnabled,
            int reminderLeadDays
    ) {
    }

    public record UpdateSettingsPreferencesRequest(
            @Pattern(regexp = "^(METRIC|IMPERIAL)$", message = "Preferred units must be METRIC or IMPERIAL")
            String preferredUnits,

            @Size(max = 64, message = "Timezone must not exceed 64 characters")
            String timezone,

            Boolean aiConsentGiven,
            Boolean vaccinationRemindersEnabled,
            Boolean appointmentRemindersEnabled,
            Boolean milestoneRemindersEnabled,

            @Min(value = 0, message = "Reminder lead days must be between 0 and 30")
            @Max(value = 30, message = "Reminder lead days must be between 0 and 30")
            Integer reminderLeadDays
    ) {
    }

    public record DeleteAccountRequest(
            @NotBlank(message = "Current password is required to delete your account")
            String currentPassword,

            @NotBlank(message = "Please type DELETE MY ACCOUNT to confirm")
            String confirmation
    ) {
    }

    public record BabyExportBundle(
            BabyResponse baby,
            List<GrowthRecordResponse> growthRecords,
            List<VaccinationResponse> vaccinations,
            List<MilestoneResponse> milestones,
            List<ActivityResponse> activities,
            List<HealthRecordResponse> healthRecords,
            List<AppointmentResponse> appointments,
            List<MemoryResponse> memories
    ) {
    }

    public record SavedProductExport(Long productId, String title, String notes, Instant savedAt) {}

    public record AccountExportResponse(
            Instant exportedAt,
            ParentProfileResponse profile,
            SettingsPreferencesResponse preferences,
            List<BabyExportBundle> babies,
            List<NotificationResponse> notifications,
            List<AiConversationDetailResponse> aiConversations,
            List<SavedProductExport> wishlist
    ) {
    }
}
