package com.tiny_wings.dashboard.dto;

import com.tiny_wings.activity.dto.ActivityResponse;
import com.tiny_wings.appointment.dto.AppointmentResponse;
import com.tiny_wings.baby.dto.BabyResponse;
import com.tiny_wings.growth.dto.GrowthRecordResponse;
import com.tiny_wings.growth.dto.GrowthSummaryResponse;
import com.tiny_wings.health.dto.HealthRecordResponse;
import com.tiny_wings.milestone.dto.MilestoneResponse;
import com.tiny_wings.vaccination.dto.VaccinationResponse;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record DashboardSummaryResponse(
        String parentName,
        String preferredUnits,
        String timezone,
        BabyResponse baby,
        GrowthSummaryResponse growthSummary,
        List<GrowthRecordResponse> recentGrowthRecords,
        List<GrowthRecordResponse> growthTrend,
        DashboardVaccinationSummary vaccinationSummary,
        DashboardMilestoneSummary milestoneSummary,
        DashboardActivitySummary activitySummary,
        List<AppointmentResponse> upcomingAppointments,
        List<HealthRecordResponse> recentHealthRecords,
        long totalHealthRecords,
        Map<String, ModuleAvailability> modules
) {
    public record ModuleAvailability(
            boolean available,
            String status,
            String label
    ) {}

    public record DashboardVaccinationSummary(
            long totalCount,
            long completedCount,
            long upcomingCount,
            long overdueCount,
            List<VaccinationResponse> upcomingDoses,
            List<VaccinationResponse> overdueDoses
    ) {}

    public record DashboardMilestoneSummary(
            long totalCount,
            long achievedCount,
            long inProgressCount,
            long plannedCount,
            List<MilestoneResponse> recentAchieved
    ) {}

    public record DashboardActivitySummary(
            LocalDate date,
            long totalToday,
            int totalSleepMinutes,
            long feedingCount,
            long diaperCount,
            List<ActivityResponse> recentActivities
    ) {}
}
