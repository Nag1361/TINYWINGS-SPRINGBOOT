package com.tiny_wings.report;

import com.tiny_wings.activity.ActivityService;
import com.tiny_wings.activity.ActivityType;
import com.tiny_wings.activity.dto.ActivityResponse;
import com.tiny_wings.appointment.AppointmentService;
import com.tiny_wings.appointment.dto.AppointmentResponse;
import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.baby.dto.BabyResponse;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.util.CsvUtils;
import com.tiny_wings.growth.GrowthRecord;
import com.tiny_wings.growth.GrowthRepository;
import com.tiny_wings.growth.GrowthService;
import com.tiny_wings.growth.dto.GrowthRecordResponse;
import com.tiny_wings.growth.dto.GrowthSummaryResponse;
import com.tiny_wings.health.HealthRecordService;
import com.tiny_wings.health.dto.HealthRecordResponse;
import com.tiny_wings.milestone.MilestoneCategory;
import com.tiny_wings.milestone.MilestoneService;
import com.tiny_wings.milestone.MilestoneStatus;
import com.tiny_wings.milestone.dto.MilestoneResponse;
import com.tiny_wings.milestone.dto.MilestoneSummaryResponse.CategoryProgress;
import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentService;
import com.tiny_wings.report.dto.ReportDtos.ActivityReport;
import com.tiny_wings.report.dto.ReportDtos.ComprehensiveReport;
import com.tiny_wings.report.dto.ReportDtos.GrowthReport;
import com.tiny_wings.report.dto.ReportDtos.MilestoneReport;
import com.tiny_wings.report.dto.ReportDtos.OverviewReport;
import com.tiny_wings.report.dto.ReportDtos.VaccinationReport;
import com.tiny_wings.vaccination.VaccinationService;
import com.tiny_wings.vaccination.VaccinationStatus;
import com.tiny_wings.vaccination.dto.VaccinationResponse;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {

    private static final String DISCLAIMER =
            "Informational summary of parent-recorded measurements and events. Does not constitute medical advice, clinical diagnosis, or percentile evaluation.";

    private final BabyService babyService;
    private final ParentService parentService;
    private final GrowthService growthService;
    private final GrowthRepository growthRepository;
    private final VaccinationService vaccinationService;
    private final ActivityService activityService;
    private final MilestoneService milestoneService;
    private final HealthRecordService healthRecordService;
    private final AppointmentService appointmentService;

    public ReportService(
            BabyService babyService,
            ParentService parentService,
            GrowthService growthService,
            GrowthRepository growthRepository,
            VaccinationService vaccinationService,
            ActivityService activityService,
            MilestoneService milestoneService,
            HealthRecordService healthRecordService,
            AppointmentService appointmentService
    ) {
        this.babyService = babyService;
        this.parentService = parentService;
        this.growthService = growthService;
        this.growthRepository = growthRepository;
        this.vaccinationService = vaccinationService;
        this.activityService = activityService;
        this.milestoneService = milestoneService;
        this.healthRecordService = healthRecordService;
        this.appointmentService = appointmentService;
    }

    @Transactional(readOnly = true)
    public OverviewReport getOverview(Long babyId, LocalDate fromDate, LocalDate toDate) {
        validateRange(fromDate, toDate);
        Baby baby = babyService.requireOwnedBaby(babyId);
        GrowthReport growth = buildGrowthReport(baby, fromDate, toDate);
        VaccinationReport vax = buildVaccinationReport(baby, fromDate, toDate);
        ActivityReport act = buildActivityReport(baby, fromDate, toDate);
        MilestoneReport ms = buildMilestoneReport(baby, fromDate, toDate);
        List<HealthRecordResponse> health = healthRecordService.list(babyId, null, fromDate, toDate, null);
        List<AppointmentResponse> appts = filterAppointments(babyId, fromDate, toDate);

        return new OverviewReport(
                babyId,
                BabyResponse.from(baby),
                fromDate,
                toDate,
                Instant.now(),
                growth.summary(),
                growth.records().size(),
                vax.totalCount(),
                vax.completedCount(),
                vax.overdueCount(),
                ms.achievedCount(),
                ms.totalCount(),
                act.totalActivities(),
                health.size(),
                appts.size(),
                DISCLAIMER
        );
    }

    @Transactional(readOnly = true)
    public GrowthReport getGrowthReport(Long babyId, LocalDate fromDate, LocalDate toDate) {
        validateRange(fromDate, toDate);
        Baby baby = babyService.requireOwnedBaby(babyId);
        return buildGrowthReport(baby, fromDate, toDate);
    }

    @Transactional(readOnly = true)
    public VaccinationReport getVaccinationReport(Long babyId, LocalDate fromDate, LocalDate toDate) {
        validateRange(fromDate, toDate);
        Baby baby = babyService.requireOwnedBaby(babyId);
        return buildVaccinationReport(baby, fromDate, toDate);
    }

    @Transactional(readOnly = true)
    public ActivityReport getActivityReport(Long babyId, LocalDate fromDate, LocalDate toDate) {
        validateRange(fromDate, toDate);
        Baby baby = babyService.requireOwnedBaby(babyId);
        return buildActivityReport(baby, fromDate, toDate);
    }

    @Transactional(readOnly = true)
    public MilestoneReport getMilestoneReport(Long babyId, LocalDate fromDate, LocalDate toDate) {
        validateRange(fromDate, toDate);
        Baby baby = babyService.requireOwnedBaby(babyId);
        return buildMilestoneReport(baby, fromDate, toDate);
    }

    @Transactional(readOnly = true)
    public ComprehensiveReport getComprehensiveReport(Long babyId, LocalDate fromDate, LocalDate toDate) {
        validateRange(fromDate, toDate);
        Parent parent = parentService.getCurrentParentEntity();
        Baby baby = babyService.requireOwnedBaby(babyId);

        GrowthReport growth = buildGrowthReport(baby, fromDate, toDate);
        VaccinationReport vax = buildVaccinationReport(baby, fromDate, toDate);
        ActivityReport act = buildActivityReport(baby, fromDate, toDate);
        MilestoneReport ms = buildMilestoneReport(baby, fromDate, toDate);
        List<HealthRecordResponse> health = healthRecordService.list(babyId, null, fromDate, toDate, null);
        List<AppointmentResponse> appts = filterAppointments(babyId, fromDate, toDate);

        OverviewReport overview = new OverviewReport(
                babyId,
                BabyResponse.from(baby),
                fromDate,
                toDate,
                Instant.now(),
                growth.summary(),
                growth.records().size(),
                vax.totalCount(),
                vax.completedCount(),
                vax.overdueCount(),
                ms.achievedCount(),
                ms.totalCount(),
                act.totalActivities(),
                health.size(),
                appts.size(),
                DISCLAIMER
        );

        return new ComprehensiveReport(
                Instant.now(),
                parent.getFullName(),
                parent.getPreferredUnits(),
                parent.getTimezone(),
                fromDate,
                toDate,
                BabyResponse.from(baby),
                overview,
                growth,
                vax,
                act,
                ms,
                health,
                appts,
                DISCLAIMER
        );
    }

    @Transactional(readOnly = true)
    public String exportCsv(Long babyId, String type, LocalDate fromDate, LocalDate toDate) {
        validateRange(fromDate, toDate);
        Baby baby = babyService.requireOwnedBaby(babyId);
        String normalizedType = type == null ? "comprehensive" : type.trim().toLowerCase(Locale.ROOT);
        List<String> lines = new ArrayList<>();

        switch (normalizedType) {
            case "growth" -> {
                lines.add(CsvUtils.toCsvRow(List.of(
                        "Baby", "Measurement Date", "Weight (kg)", "Height (cm)", "Head Circumference (cm)", "Notes")));
                for (GrowthRecordResponse r : growthService.getHistory(babyId, fromDate, toDate)) {
                    lines.add(CsvUtils.toCsvRow(Arrays.asList(
                            baby.getName(), r.measurementDate(), r.weightKg(), r.heightCm(),
                            r.headCircumferenceCm(), r.notes())));
                }
            }
            case "vaccinations" -> {
                lines.add(CsvUtils.toCsvRow(List.of(
                        "Baby", "Vaccine", "Dose", "Scheduled Date", "Administration Date", "Status", "Provider", "Notes")));
                for (VaccinationResponse v : buildVaccinationReport(baby, fromDate, toDate).records()) {
                    lines.add(CsvUtils.toCsvRow(Arrays.asList(
                            baby.getName(), v.vaccineName(), v.doseLabel(), v.scheduledDate(),
                            v.administrationDate(), v.status(), v.provider(), v.notes())));
                }
            }
            case "activities" -> {
                lines.add(CsvUtils.toCsvRow(List.of(
                        "Baby", "Type", "Start Time", "End Time", "Duration (min)", "Feeding", "Diaper", "Notes")));
                for (ActivityResponse a : activityService.list(babyId, fromDate, toDate, null)) {
                    String feeding = a.feedingQuantity() != null
                            ? a.feedingQuantity() + " " + (a.feedingUnit() != null ? a.feedingUnit() : "")
                            : (a.feedingType() != null ? a.feedingType().name() : "");
                    lines.add(CsvUtils.toCsvRow(Arrays.asList(
                            baby.getName(), a.activityType(), a.startTime(), a.endTime(),
                            a.durationMinutes(), feeding, a.diaperType(), a.notes())));
                }
            }
            case "milestones" -> {
                lines.add(CsvUtils.toCsvRow(List.of(
                        "Baby", "Title", "Category", "Status", "Target Date", "Achieved Date", "Notes")));
                for (MilestoneResponse m : buildMilestoneReport(baby, fromDate, toDate).records()) {
                    lines.add(CsvUtils.toCsvRow(Arrays.asList(
                            baby.getName(), m.title(), m.category(), m.status(),
                            m.targetDate(), m.achievedDate(), m.notes())));
                }
            }
            case "health", "health-records" -> {
                lines.add(CsvUtils.toCsvRow(List.of(
                        "Baby", "Date", "Category", "Title", "Status", "Provider", "Medication", "Instructions", "Notes")));
                for (HealthRecordResponse h : healthRecordService.list(babyId, null, fromDate, toDate, null)) {
                    lines.add(CsvUtils.toCsvRow(Arrays.asList(
                            baby.getName(), h.recordDate(), h.category(), h.title(), h.status(),
                            h.provider(), h.medicationName(), h.clinicianInstructions(), h.notes())));
                }
            }
            case "appointments" -> {
                lines.add(CsvUtils.toCsvRow(List.of(
                        "Baby", "Date/Time", "Doctor", "Specialty", "Clinic", "Reason", "Status", "Notes")));
                for (AppointmentResponse ap : filterAppointments(babyId, fromDate, toDate)) {
                    lines.add(CsvUtils.toCsvRow(Arrays.asList(
                            baby.getName(), ap.appointmentTime(), ap.doctorName(), ap.specialty(),
                            ap.clinicName(), ap.reason(), ap.status(), ap.notes())));
                }
            }
            default -> {
                lines.add(CsvUtils.toCsvRow(List.of("Section", "Baby", "Date", "Item", "Details", "Status")));
                for (GrowthRecordResponse r : growthService.getHistory(babyId, fromDate, toDate)) {
                    lines.add(CsvUtils.toCsvRow(List.of(
                            "Growth", baby.getName(), r.measurementDate(), "Measurement",
                            r.weightKg() + " kg / " + r.heightCm() + " cm", "RECORDED")));
                }
                for (VaccinationResponse v : buildVaccinationReport(baby, fromDate, toDate).records()) {
                    lines.add(CsvUtils.toCsvRow(List.of(
                            "Vaccination", baby.getName(), v.scheduledDate(), v.vaccineName(),
                            v.doseLabel() != null ? v.doseLabel() : "", v.status())));
                }
                for (MilestoneResponse m : buildMilestoneReport(baby, fromDate, toDate).records()) {
                    lines.add(CsvUtils.toCsvRow(List.of(
                            "Milestone", baby.getName(),
                            m.achievedDate() != null ? m.achievedDate() : (m.targetDate() != null ? m.targetDate() : ""),
                            m.title(), m.category(), m.status())));
                }
                for (ActivityResponse a : activityService.list(babyId, fromDate, toDate, null)) {
                    lines.add(CsvUtils.toCsvRow(List.of(
                            "Activity", baby.getName(), a.startTime(), a.activityType(),
                            a.durationMinutes() != null ? a.durationMinutes() + " min" : "",
                            a.notes() != null ? a.notes() : "")));
                }
                for (HealthRecordResponse h : healthRecordService.list(babyId, null, fromDate, toDate, null)) {
                    lines.add(CsvUtils.toCsvRow(List.of(
                            "Health Record", baby.getName(), h.recordDate(), h.title(),
                            h.category(), h.status() != null ? h.status() : "")));
                }
                for (AppointmentResponse ap : filterAppointments(babyId, fromDate, toDate)) {
                    lines.add(CsvUtils.toCsvRow(List.of(
                            "Appointment", baby.getName(), ap.appointmentTime(), ap.doctorName(),
                            ap.reason(), ap.status())));
                }
            }
        }
        return String.join("\n", lines);
    }

    private GrowthReport buildGrowthReport(Baby baby, LocalDate fromDate, LocalDate toDate) {
        List<GrowthRecordResponse> records = growthService.getHistory(baby.getId(), fromDate, toDate);
        long totalCount = growthRepository.countByBabyId(baby.getId());
        List<GrowthRecord> latestWindow = growthRepository.findByBabyIdOrderByMeasurementDateDescCreatedAtDesc(
                baby.getId(), PageRequest.of(0, 12));
        LocalDate earliestDate = growthRepository.findTopByBabyIdOrderByMeasurementDateAscCreatedAtAsc(baby.getId())
                .map(GrowthRecord::getMeasurementDate)
                .orElse(null);
        GrowthSummaryResponse summary = growthService.buildSummary(baby, latestWindow, totalCount, earliestDate);
        return new GrowthReport(
                baby.getId(),
                baby.getName(),
                fromDate,
                toDate,
                Instant.now(),
                summary,
                records
        );
    }

    private VaccinationReport buildVaccinationReport(Baby baby, LocalDate fromDate, LocalDate toDate) {
        List<VaccinationResponse> filtered = vaccinationService.list(baby.getId(), null, null)
                .stream()
                .filter(v -> inDateRange(v.scheduledDate(), fromDate, toDate))
                .toList();
        long scheduled = filtered.stream().filter(v -> v.status() == VaccinationStatus.SCHEDULED).count();
        long completed = filtered.stream().filter(v -> v.status() == VaccinationStatus.COMPLETED).count();
        long overdue = filtered.stream().filter(v -> v.status() == VaccinationStatus.OVERDUE).count();
        long cancelled = filtered.stream().filter(v -> v.status() == VaccinationStatus.CANCELLED).count();
        return new VaccinationReport(
                baby.getId(),
                baby.getName(),
                fromDate,
                toDate,
                Instant.now(),
                filtered.size(),
                scheduled,
                completed,
                overdue,
                cancelled,
                filtered
        );
    }

    private ActivityReport buildActivityReport(Baby baby, LocalDate fromDate, LocalDate toDate) {
        List<ActivityResponse> records = activityService.list(baby.getId(), fromDate, toDate, null);
        int sleepMins = records.stream()
                .filter(r -> r.activityType() == ActivityType.SLEEP && r.durationMinutes() != null)
                .mapToInt(ActivityResponse::durationMinutes)
                .sum();
        long feedCount = records.stream().filter(r -> r.activityType() == ActivityType.FEEDING).count();
        long diaperCount = records.stream().filter(r -> r.activityType() == ActivityType.DIAPER).count();
        long bathCount = records.stream().filter(r -> r.activityType() == ActivityType.BATH).count();
        int playMins = records.stream()
                .filter(r -> r.activityType() == ActivityType.PLAY && r.durationMinutes() != null)
                .mapToInt(ActivityResponse::durationMinutes)
                .sum();
        return new ActivityReport(
                baby.getId(),
                baby.getName(),
                fromDate,
                toDate,
                Instant.now(),
                records.size(),
                sleepMins,
                feedCount,
                diaperCount,
                bathCount,
                playMins,
                records
        );
    }

    private MilestoneReport buildMilestoneReport(Baby baby, LocalDate fromDate, LocalDate toDate) {
        List<MilestoneResponse> filtered = milestoneService.list(baby.getId(), null, null)
                .stream()
                .filter(m -> {
                    LocalDate ref = m.achievedDate() != null ? m.achievedDate() : m.targetDate();
                    return ref == null || inDateRange(ref, fromDate, toDate);
                })
                .toList();
        long planned = filtered.stream().filter(m -> m.status() == MilestoneStatus.PLANNED).count();
        long inProgress = filtered.stream().filter(m -> m.status() == MilestoneStatus.IN_PROGRESS).count();
        long achieved = filtered.stream().filter(m -> m.status() == MilestoneStatus.ACHIEVED).count();
        List<CategoryProgress> byCategory = Arrays.stream(MilestoneCategory.values())
                .map(cat -> new CategoryProgress(
                        cat,
                        filtered.stream().filter(m -> m.category() == cat).count(),
                        filtered.stream().filter(m -> m.category() == cat && m.status() == MilestoneStatus.ACHIEVED).count()
                ))
                .toList();
        return new MilestoneReport(
                baby.getId(),
                baby.getName(),
                fromDate,
                toDate,
                Instant.now(),
                filtered.size(),
                planned,
                inProgress,
                achieved,
                byCategory,
                filtered
        );
    }

    private List<AppointmentResponse> filterAppointments(Long babyId, LocalDate fromDate, LocalDate toDate) {
        ZoneId zone = activityService.resolveParentZone();
        return appointmentService.list(babyId, null, null)
                .stream()
                .filter(a -> {
                    LocalDate apptDate = a.appointmentTime().atZone(zone).toLocalDate();
                    return inDateRange(apptDate, fromDate, toDate);
                })
                .toList();
    }

    private boolean inDateRange(LocalDate date, LocalDate fromDate, LocalDate toDate) {
        if (date == null) return true;
        if (fromDate != null && date.isBefore(fromDate)) return false;
        return toDate == null || !date.isAfter(toDate);
    }

    private void validateRange(LocalDate fromDate, LocalDate toDate) {
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BadRequestException("Start date cannot be after end date");
        }
    }
}
