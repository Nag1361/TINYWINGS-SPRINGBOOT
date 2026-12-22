package com.tiny_wings.report.dto;

import com.tiny_wings.activity.dto.ActivityResponse;
import com.tiny_wings.appointment.dto.AppointmentResponse;
import com.tiny_wings.baby.dto.BabyResponse;
import com.tiny_wings.growth.dto.GrowthRecordResponse;
import com.tiny_wings.growth.dto.GrowthSummaryResponse;
import com.tiny_wings.health.dto.HealthRecordResponse;
import com.tiny_wings.milestone.dto.MilestoneResponse;
import com.tiny_wings.milestone.dto.MilestoneSummaryResponse.CategoryProgress;
import com.tiny_wings.vaccination.dto.VaccinationResponse;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class ReportDtos {

    private ReportDtos() {
    }

    public record OverviewReport(
            Long babyId,
            BabyResponse baby,
            LocalDate fromDate,
            LocalDate toDate,
            Instant generatedAt,
            GrowthSummaryResponse latestGrowth,
            long growthRecordsInRange,
            long vaccinationsTotal,
            long vaccinationsCompleted,
            long vaccinationsOverdue,
            long milestonesAchieved,
            long milestonesTotal,
            long activitiesInRange,
            long healthRecordsInRange,
            long appointmentsInRange,
            String disclaimer
    ) {}

    public record GrowthReport(
            Long babyId,
            String babyName,
            LocalDate fromDate,
            LocalDate toDate,
            Instant generatedAt,
            GrowthSummaryResponse summary,
            List<GrowthRecordResponse> records
    ) {}

    public record VaccinationReport(
            Long babyId,
            String babyName,
            LocalDate fromDate,
            LocalDate toDate,
            Instant generatedAt,
            long totalCount,
            long scheduledCount,
            long completedCount,
            long overdueCount,
            long cancelledCount,
            List<VaccinationResponse> records
    ) {}

    public record ActivityReport(
            Long babyId,
            String babyName,
            LocalDate fromDate,
            LocalDate toDate,
            Instant generatedAt,
            long totalActivities,
            int totalSleepMinutes,
            long feedingCount,
            long diaperCount,
            long bathCount,
            int playMinutes,
            List<ActivityResponse> records
    ) {}

    public record MilestoneReport(
            Long babyId,
            String babyName,
            LocalDate fromDate,
            LocalDate toDate,
            Instant generatedAt,
            long totalCount,
            long plannedCount,
            long inProgressCount,
            long achievedCount,
            List<CategoryProgress> byCategory,
            List<MilestoneResponse> records
    ) {}

    public record ComprehensiveReport(
            Instant generatedAt,
            String parentName,
            String preferredUnits,
            String timezone,
            LocalDate fromDate,
            LocalDate toDate,
            BabyResponse baby,
            OverviewReport overview,
            GrowthReport growth,
            VaccinationReport vaccinations,
            ActivityReport activities,
            MilestoneReport milestones,
            List<HealthRecordResponse> healthRecords,
            List<AppointmentResponse> appointments,
            String disclaimer
    ) {}
}
