package com.tiny_wings.dashboard;

import com.tiny_wings.activity.ActivityRecord;
import com.tiny_wings.activity.ActivityRepository;
import com.tiny_wings.activity.ActivityService;
import com.tiny_wings.activity.ActivityType;
import com.tiny_wings.activity.dto.ActivityResponse;
import com.tiny_wings.appointment.AppointmentRepository;
import com.tiny_wings.appointment.AppointmentStatus;
import com.tiny_wings.appointment.dto.AppointmentResponse;
import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.baby.dto.BabyResponse;
import com.tiny_wings.dashboard.dto.DashboardSummaryResponse;
import com.tiny_wings.dashboard.dto.DashboardSummaryResponse.DashboardActivitySummary;
import com.tiny_wings.dashboard.dto.DashboardSummaryResponse.DashboardMilestoneSummary;
import com.tiny_wings.dashboard.dto.DashboardSummaryResponse.DashboardVaccinationSummary;
import com.tiny_wings.dashboard.dto.DashboardSummaryResponse.ModuleAvailability;
import com.tiny_wings.growth.GrowthRecord;
import com.tiny_wings.growth.GrowthRepository;
import com.tiny_wings.growth.GrowthService;
import com.tiny_wings.growth.dto.GrowthRecordResponse;
import com.tiny_wings.growth.dto.GrowthSummaryResponse;
import com.tiny_wings.health.HealthRecordRepository;
import com.tiny_wings.health.dto.HealthRecordResponse;
import com.tiny_wings.milestone.MilestoneRepository;
import com.tiny_wings.milestone.MilestoneStatus;
import com.tiny_wings.milestone.dto.MilestoneResponse;
import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentService;
import com.tiny_wings.vaccination.VaccinationRepository;
import com.tiny_wings.vaccination.VaccinationService;
import com.tiny_wings.vaccination.VaccinationStatus;
import com.tiny_wings.vaccination.dto.VaccinationResponse;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private static final List<VaccinationStatus> ACTIVE_VAX_STATUSES =
            List.of(VaccinationStatus.SCHEDULED, VaccinationStatus.OVERDUE);
    private static final List<AppointmentStatus> UPCOMING_APPT_STATUSES =
            List.of(AppointmentStatus.SCHEDULED, AppointmentStatus.RESCHEDULED);

    private final ParentService parentService;
    private final BabyService babyService;
    private final GrowthRepository growthRepository;
    private final GrowthService growthService;
    private final VaccinationRepository vaccinationRepository;
    private final VaccinationService vaccinationService;
    private final MilestoneRepository milestoneRepository;
    private final ActivityRepository activityRepository;
    private final ActivityService activityService;
    private final HealthRecordRepository healthRecordRepository;
    private final AppointmentRepository appointmentRepository;

    public DashboardService(
            ParentService parentService,
            BabyService babyService,
            GrowthRepository growthRepository,
            GrowthService growthService,
            VaccinationRepository vaccinationRepository,
            VaccinationService vaccinationService,
            MilestoneRepository milestoneRepository,
            ActivityRepository activityRepository,
            ActivityService activityService,
            HealthRecordRepository healthRecordRepository,
            AppointmentRepository appointmentRepository
    ) {
        this.parentService = parentService;
        this.babyService = babyService;
        this.growthRepository = growthRepository;
        this.growthService = growthService;
        this.vaccinationRepository = vaccinationRepository;
        this.vaccinationService = vaccinationService;
        this.milestoneRepository = milestoneRepository;
        this.activityRepository = activityRepository;
        this.activityService = activityService;
        this.healthRecordRepository = healthRecordRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboard(Long babyId) {
        Parent parent = parentService.getCurrentParentEntity();
        Baby baby = babyService.requireOwnedBaby(babyId);
        ZoneId parentZone = activityService.resolveParentZone();
        LocalDate todayUtc = LocalDate.now(ZoneOffset.UTC);
        LocalDate todayParent = LocalDate.now(parentZone);

        // 1. Bounded Growth Queries
        long growthTotal = growthRepository.countByBabyId(baby.getId());
        List<GrowthRecord> latestGrowth = growthRepository.findByBabyIdOrderByMeasurementDateDescCreatedAtDesc(
                baby.getId(), PageRequest.of(0, 12));
        LocalDate earliestGrowthDate = growthRepository.findTopByBabyIdOrderByMeasurementDateAscCreatedAtAsc(baby.getId())
                .map(GrowthRecord::getMeasurementDate)
                .orElse(null);
        GrowthSummaryResponse growthSummary = growthService.buildSummary(
                baby, latestGrowth, growthTotal, earliestGrowthDate);

        List<GrowthRecordResponse> recentGrowthRecords = latestGrowth.stream()
                .limit(5)
                .map(GrowthRecordResponse::from)
                .toList();
        List<GrowthRecordResponse> growthTrend = new ArrayList<>(
                latestGrowth.stream().map(GrowthRecordResponse::from).toList());
        Collections.reverse(growthTrend);

        // 2. Bounded Vaccination Aggregates & Top Lists
        long vaxTotal = vaccinationRepository.countByBabyId(baby.getId());
        long vaxCompleted = vaccinationRepository.countByBabyIdAndStatus(baby.getId(), VaccinationStatus.COMPLETED);
        long vaxUpcomingCount = vaccinationRepository.countByBabyIdAndStatusInAndScheduledDateGreaterThanEqual(
                baby.getId(), ACTIVE_VAX_STATUSES, todayUtc);
        long vaxOverdueCount = vaccinationRepository.countByBabyIdAndStatusInAndScheduledDateLessThan(
                baby.getId(), ACTIVE_VAX_STATUSES, todayUtc);
        List<VaccinationResponse> upcomingDoses = vaccinationRepository
                .findByBabyIdAndStatusInAndScheduledDateGreaterThanEqualOrderByScheduledDateAsc(
                        baby.getId(), ACTIVE_VAX_STATUSES, todayUtc, PageRequest.of(0, 5))
                .stream()
                .map(v -> VaccinationResponse.from(v, vaccinationService.deriveEffectiveStatus(v, todayUtc)))
                .toList();
        List<VaccinationResponse> overdueDoses = vaccinationRepository
                .findByBabyIdAndStatusInAndScheduledDateLessThanOrderByScheduledDateAsc(
                        baby.getId(), ACTIVE_VAX_STATUSES, todayUtc, PageRequest.of(0, 5))
                .stream()
                .map(v -> VaccinationResponse.from(v, vaccinationService.deriveEffectiveStatus(v, todayUtc)))
                .toList();
        DashboardVaccinationSummary vaxSummary = new DashboardVaccinationSummary(
                vaxTotal, vaxCompleted, vaxUpcomingCount, vaxOverdueCount, upcomingDoses, overdueDoses);

        // 3. Bounded Milestone Aggregates & Top Recently Achieved
        long msTotal = milestoneRepository.countByBabyId(baby.getId());
        long msAchieved = milestoneRepository.countByBabyIdAndStatus(baby.getId(), MilestoneStatus.ACHIEVED);
        long msInProgress = milestoneRepository.countByBabyIdAndStatus(baby.getId(), MilestoneStatus.IN_PROGRESS);
        long msPlanned = milestoneRepository.countByBabyIdAndStatus(baby.getId(), MilestoneStatus.PLANNED);
        List<MilestoneResponse> recentAchieved = milestoneRepository
                .findByBabyIdAndStatusOrderByAchievedDateDescCreatedAtDesc(
                        baby.getId(), MilestoneStatus.ACHIEVED, PageRequest.of(0, 5))
                .stream()
                .map(MilestoneResponse::from)
                .toList();
        DashboardMilestoneSummary milestoneSummary = new DashboardMilestoneSummary(
                msTotal, msAchieved, msInProgress, msPlanned, recentAchieved);

        // 4. Today's Bounded Activity Summary & Recent 5 Activities
        Instant dayStart = todayParent.atStartOfDay(parentZone).toInstant();
        Instant dayEnd = todayParent.plusDays(1).atStartOfDay(parentZone).toInstant().minusNanos(1);
        List<ActivityRecord> todayActivities = activityRepository
                .findByBabyIdAndStartTimeBetweenOrderByStartTimeDescCreatedAtDesc(baby.getId(), dayStart, dayEnd);
        int todaySleepMins = todayActivities.stream()
                .filter(a -> a.getActivityType() == ActivityType.SLEEP && a.getDurationMinutes() != null)
                .mapToInt(ActivityRecord::getDurationMinutes)
                .sum();
        long todayFeeds = todayActivities.stream()
                .filter(a -> a.getActivityType() == ActivityType.FEEDING)
                .count();
        long todayDiapers = todayActivities.stream()
                .filter(a -> a.getActivityType() == ActivityType.DIAPER)
                .count();
        List<ActivityResponse> recentActivities = activityRepository
                .findByBabyIdOrderByStartTimeDescCreatedAtDesc(baby.getId(), PageRequest.of(0, 5))
                .stream()
                .map(ActivityResponse::from)
                .toList();
        DashboardActivitySummary activitySummary = new DashboardActivitySummary(
                todayParent, todayActivities.size(), todaySleepMins, todayFeeds, todayDiapers, recentActivities);

        // 5. Bounded Upcoming Appointments & Recent Health Records
        List<AppointmentResponse> upcomingAppointments = appointmentRepository
                .findByBabyIdAndStatusInAndAppointmentTimeGreaterThanEqualOrderByAppointmentTimeAsc(
                        baby.getId(),
                        UPCOMING_APPT_STATUSES,
                        Instant.now().minusSeconds(300),
                        PageRequest.of(0, 5))
                .stream()
                .map(AppointmentResponse::from)
                .toList();

        long totalHealthRecords = healthRecordRepository.countByBabyId(baby.getId());
        List<HealthRecordResponse> recentHealthRecords = healthRecordRepository
                .findByBabyIdOrderByRecordDateDescCreatedAtDesc(baby.getId(), PageRequest.of(0, 5))
                .stream()
                .map(HealthRecordResponse::from)
                .toList();

        Map<String, ModuleAvailability> modules = new LinkedHashMap<>();
        modules.put("growth", new ModuleAvailability(true, "AVAILABLE", "Growth Tracking"));
        modules.put("vaccinations", new ModuleAvailability(true, "AVAILABLE", "Vaccinations"));
        modules.put("milestones", new ModuleAvailability(true, "AVAILABLE", "Milestones"));
        modules.put("activities", new ModuleAvailability(true, "AVAILABLE", "Daily Activities"));
        modules.put("healthRecords", new ModuleAvailability(true, "AVAILABLE", "Health Records"));
        modules.put("appointments", new ModuleAvailability(true, "AVAILABLE", "Appointments"));

        return new DashboardSummaryResponse(
                parent.getFullName(),
                parent.getPreferredUnits(),
                parent.getTimezone(),
                BabyResponse.from(baby),
                growthSummary,
                recentGrowthRecords,
                growthTrend,
                vaxSummary,
                milestoneSummary,
                activitySummary,
                upcomingAppointments,
                recentHealthRecords,
                totalHealthRecords,
                modules
        );
    }
}
