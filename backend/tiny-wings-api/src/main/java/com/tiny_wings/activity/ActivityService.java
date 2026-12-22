package com.tiny_wings.activity;

import static com.tiny_wings.common.util.TextUtils.trimToNull;

import com.tiny_wings.activity.dto.ActivityRequest;
import com.tiny_wings.activity.dto.ActivityResponse;
import com.tiny_wings.activity.dto.ActivitySummaryResponse;
import com.tiny_wings.activity.dto.ActivitySummaryResponse.DailyActivityBreakdown;
import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentService;
import java.time.DateTimeException;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final BabyService babyService;
    private final ParentService parentService;

    public ActivityService(
            ActivityRepository activityRepository,
            BabyService babyService,
            ParentService parentService
    ) {
        this.activityRepository = activityRepository;
        this.babyService = babyService;
        this.parentService = parentService;
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> list(Long babyId, LocalDate fromDate, LocalDate toDate, ActivityType type) {
        babyService.requireOwnedBaby(babyId);
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BadRequestException("Start date cannot be after end date");
        }
        ZoneId zone = resolveParentZone();

        List<ActivityRecord> records;
        if (fromDate != null || toDate != null) {
            Instant start = fromDate != null
                    ? fromDate.atStartOfDay(zone).toInstant()
                    : Instant.EPOCH;
            Instant end = toDate != null
                    ? toDate.plusDays(1).atStartOfDay(zone).toInstant().minusNanos(1)
                    : Instant.now().plusSeconds(300);
            records = activityRepository.findByBabyIdAndStartTimeBetweenOrderByStartTimeDescCreatedAtDesc(
                    babyId, start, end);
        } else {
            records = activityRepository.findByBabyIdOrderByStartTimeDescCreatedAtDesc(babyId);
        }

        return records.stream()
                .filter(r -> type == null || r.getActivityType() == type)
                .map(ActivityResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ActivityResponse get(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        return ActivityResponse.from(findOwned(babyId, id));
    }

    @Transactional
    public ActivityResponse create(Long babyId, ActivityRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        ActivityRecord record = new ActivityRecord();
        record.setBaby(baby);
        applyAndValidate(record, baby, request, resolveParentZone());
        return ActivityResponse.from(activityRepository.save(record));
    }

    @Transactional
    public ActivityResponse update(Long babyId, Long id, ActivityRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        ActivityRecord record = findOwned(babyId, id);
        applyAndValidate(record, baby, request, resolveParentZone());
        return ActivityResponse.from(activityRepository.save(record));
    }

    @Transactional
    public void delete(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        ActivityRecord record = findOwned(babyId, id);
        activityRepository.delete(record);
    }

    @Transactional(readOnly = true)
    public ActivitySummaryResponse getSummary(Long babyId, LocalDate date) {
        babyService.requireOwnedBaby(babyId);
        ZoneId zone = resolveParentZone();
        LocalDate targetDate = date != null ? date : LocalDate.now(zone);
        return buildSummary(babyId, targetDate, zone);
    }

    public ActivitySummaryResponse buildSummary(Long babyId, LocalDate targetDate, ZoneId zone) {
        LocalDate windowStartDate = targetDate.minusDays(6);
        Instant windowStart = windowStartDate.atStartOfDay(zone).toInstant();
        Instant windowEnd = targetDate.plusDays(1).atStartOfDay(zone).toInstant().minusNanos(1);

        List<ActivityRecord> weekRecords = activityRepository
                .findByBabyIdAndStartTimeBetweenOrderByStartTimeDescCreatedAtDesc(babyId, windowStart, windowEnd);

        Map<LocalDate, List<ActivityRecord>> byDay = weekRecords.stream()
                .collect(Collectors.groupingBy(r -> r.getStartTime().atZone(zone).toLocalDate()));

        List<ActivityRecord> dayRecords = byDay.getOrDefault(targetDate, List.of());

        int totalSleepMinutes = dayRecords.stream()
                .filter(r -> r.getActivityType() == ActivityType.SLEEP && r.getDurationMinutes() != null)
                .mapToInt(ActivityRecord::getDurationMinutes)
                .sum();
        long feedingCount = dayRecords.stream()
                .filter(r -> r.getActivityType() == ActivityType.FEEDING)
                .count();
        long diaperCount = dayRecords.stream()
                .filter(r -> r.getActivityType() == ActivityType.DIAPER)
                .count();
        long bathCount = dayRecords.stream()
                .filter(r -> r.getActivityType() == ActivityType.BATH)
                .count();
        int playMinutes = dayRecords.stream()
                .filter(r -> r.getActivityType() == ActivityType.PLAY && r.getDurationMinutes() != null)
                .mapToInt(ActivityRecord::getDurationMinutes)
                .sum();

        List<DailyActivityBreakdown> breakdown = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate d = windowStartDate.plusDays(i);
            List<ActivityRecord> list = byDay.getOrDefault(d, List.of());
            int sleepMins = list.stream()
                    .filter(r -> r.getActivityType() == ActivityType.SLEEP && r.getDurationMinutes() != null)
                    .mapToInt(ActivityRecord::getDurationMinutes)
                    .sum();
            long feeds = list.stream().filter(r -> r.getActivityType() == ActivityType.FEEDING).count();
            long diapers = list.stream().filter(r -> r.getActivityType() == ActivityType.DIAPER).count();
            breakdown.add(new DailyActivityBreakdown(d, sleepMins, feeds, diapers));
        }

        List<ActivityResponse> recent = weekRecords.stream()
                .limit(5)
                .map(ActivityResponse::from)
                .toList();

        return new ActivitySummaryResponse(
                babyId,
                targetDate,
                dayRecords.size(),
                totalSleepMinutes,
                feedingCount,
                diaperCount,
                bathCount,
                playMinutes,
                breakdown,
                recent
        );
    }

    public ZoneId resolveParentZone() {
        Parent parent = parentService.getCurrentParentEntity();
        String tz = parent.getTimezone();
        if (tz == null || tz.isBlank()) {
            return ZoneOffset.UTC;
        }
        try {
            return ZoneId.of(tz.trim());
        } catch (DateTimeException ex) {
            return ZoneOffset.UTC;
        }
    }

    private ActivityRecord findOwned(Long babyId, Long id) {
        return activityRepository.findByIdAndBabyId(id, babyId)
                .orElseThrow(() -> new ResourceNotFoundException("Activity record not found"));
    }

    private void applyAndValidate(ActivityRecord record, Baby baby, ActivityRequest req, ZoneId zone) {
        Instant nowAllowance = Instant.now().plusSeconds(120);
        if (req.startTime().isAfter(nowAllowance)) {
            throw new BadRequestException("Activity start time cannot be in the future");
        }
        Instant minStart = baby.getDateOfBirth().atStartOfDay(zone).toInstant();
        if (req.startTime().isBefore(minStart)) {
            throw new BadRequestException("Activity start time cannot be before baby's date of birth");
        }

        Integer derivedDuration = req.durationMinutes();
        if (req.endTime() != null) {
            if (req.endTime().isBefore(req.startTime())) {
                throw new BadRequestException("End time cannot be before start time");
            }
            if (req.endTime().isAfter(nowAllowance)) {
                throw new BadRequestException("Activity end time cannot be in the future");
            }
            long mins = Duration.between(req.startTime(), req.endTime()).toMinutes();
            if (mins > 1440) {
                throw new BadRequestException("Single activity duration cannot exceed 24 hours");
            }
            derivedDuration = (int) mins;
        } else if (derivedDuration != null && derivedDuration < 0) {
            throw new BadRequestException("Duration cannot be negative");
        }

        record.setActivityType(req.activityType());
        record.setStartTime(req.startTime());
        record.setEndTime(req.endTime());
        record.setDurationMinutes(derivedDuration);
        record.setNotes(trimToNull(req.notes()));

        switch (req.activityType()) {
            case FEEDING -> {
                if (req.feedingQuantity() != null && req.feedingUnit() == null) {
                    throw new BadRequestException("Feeding unit is required when quantity is provided");
                }
                record.setFeedingQuantity(req.feedingQuantity());
                record.setFeedingUnit(req.feedingUnit());
                record.setFeedingType(req.feedingType());
                record.setDiaperType(null);
            }
            case DIAPER -> {
                if (req.diaperType() == null) {
                    throw new BadRequestException("Diaper type is required for diaper activities");
                }
                record.setDiaperType(req.diaperType());
                record.setFeedingQuantity(null);
                record.setFeedingUnit(null);
                record.setFeedingType(null);
            }
            case SLEEP, BATH, PLAY, OTHER -> {
                record.setFeedingQuantity(null);
                record.setFeedingUnit(null);
                record.setFeedingType(null);
                record.setDiaperType(null);
            }
        }
    }
}
