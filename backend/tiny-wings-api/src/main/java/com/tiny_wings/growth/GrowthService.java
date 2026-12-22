package com.tiny_wings.growth;

import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.growth.dto.GrowthRecordRequest;
import com.tiny_wings.growth.dto.GrowthRecordResponse;
import com.tiny_wings.growth.dto.GrowthSummaryResponse;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GrowthService {

    private final GrowthRepository growthRepository;
    private final BabyService babyService;

    public GrowthService(GrowthRepository growthRepository, BabyService babyService) {
        this.growthRepository = growthRepository;
        this.babyService = babyService;
    }

    @Transactional(readOnly = true)
    public List<GrowthRecordResponse> getHistory(Long babyId, LocalDate fromDate, LocalDate toDate) {
        babyService.requireOwnedBaby(babyId);
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BadRequestException("Start date cannot be after end date");
        }
        List<GrowthRecord> records = findFilteredRecords(babyId, fromDate, toDate);
        return records.stream().map(GrowthRecordResponse::from).toList();
    }

    @Transactional
    public GrowthRecordResponse createRecord(Long babyId, GrowthRecordRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        validateMeasurementDate(baby, request.measurementDate());

        GrowthRecord record = new GrowthRecord();
        record.setBaby(baby);
        applyRequest(record, request);
        GrowthRecord saved = growthRepository.save(record);
        return GrowthRecordResponse.from(saved);
    }

    @Transactional
    public GrowthRecordResponse updateRecord(Long babyId, Long recordId, GrowthRecordRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        validateMeasurementDate(baby, request.measurementDate());

        GrowthRecord record = growthRepository.findByIdAndBabyId(recordId, baby.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Growth record not found"));

        applyRequest(record, request);
        GrowthRecord saved = growthRepository.save(record);
        return GrowthRecordResponse.from(saved);
    }

    @Transactional
    public void deleteRecord(Long babyId, Long recordId) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        GrowthRecord record = growthRepository.findByIdAndBabyId(recordId, baby.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Growth record not found"));
        growthRepository.delete(record);
    }

    @Transactional(readOnly = true)
    public GrowthSummaryResponse getSummary(Long babyId) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        List<GrowthRecord> descRecords = growthRepository.findByBabyIdOrderByMeasurementDateDescCreatedAtDesc(baby.getId());
        return buildSummary(baby, descRecords);
    }

    @Transactional(readOnly = true)
    public List<GrowthRecordResponse> getRecentRecords(Long babyId, int limit) {
        babyService.requireOwnedBaby(babyId);
        return growthRepository.findByBabyIdOrderByMeasurementDateDescCreatedAtDesc(babyId)
                .stream()
                .limit(limit)
                .map(GrowthRecordResponse::from)
                .toList();
    }

    public GrowthSummaryResponse buildSummary(Baby baby, List<GrowthRecord> descRecords) {
        if (descRecords.isEmpty()) {
            return emptySummary(baby.getId());
        }
        GrowthRecord earliest = descRecords.get(descRecords.size() - 1);
        return buildSummary(baby, descRecords, descRecords.size(), earliest.getMeasurementDate());
    }

    public GrowthSummaryResponse buildSummary(
            Baby baby,
            List<GrowthRecord> descRecords,
            long totalCount,
            LocalDate firstMeasurementDate
    ) {
        if (descRecords.isEmpty()) {
            return emptySummary(baby.getId());
        }

        GrowthRecord latest = descRecords.get(0);
        GrowthRecord previous = descRecords.size() > 1 ? descRecords.get(1) : null;

        List<GrowthRecord> headRecords = descRecords.stream()
                .filter(r -> r.getHeadCircumferenceCm() != null)
                .toList();
        GrowthRecord latestHead = headRecords.isEmpty() ? null : headRecords.get(0);
        GrowthRecord previousHead = headRecords.size() > 1 ? headRecords.get(1) : null;

        BigDecimal weightChange = previous != null
                ? latest.getWeightKg().subtract(previous.getWeightKg())
                : null;
        BigDecimal heightChange = previous != null
                ? latest.getHeightCm().subtract(previous.getHeightCm())
                : null;
        BigDecimal headChange = (latestHead != null && previousHead != null)
                ? latestHead.getHeadCircumferenceCm().subtract(previousHead.getHeadCircumferenceCm())
                : null;

        BigDecimal weightSinceBirth = baby.getBirthWeightKg() != null
                ? latest.getWeightKg().subtract(baby.getBirthWeightKg())
                : null;
        BigDecimal heightSinceBirth = baby.getBirthHeightCm() != null
                ? latest.getHeightCm().subtract(baby.getBirthHeightCm())
                : null;

        return new GrowthSummaryResponse(
                baby.getId(),
                totalCount,
                GrowthRecordResponse.from(latest),
                previous != null ? GrowthRecordResponse.from(previous) : null,
                latest.getWeightKg(),
                latest.getHeightCm(),
                latestHead != null ? latestHead.getHeadCircumferenceCm() : null,
                latestHead != null ? latestHead.getMeasurementDate() : null,
                weightChange,
                heightChange,
                headChange,
                weightSinceBirth,
                heightSinceBirth,
                firstMeasurementDate,
                latest.getMeasurementDate()
        );
    }

    private GrowthSummaryResponse emptySummary(Long babyId) {
        return new GrowthSummaryResponse(
                babyId,
                0L,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
        );
    }

    private List<GrowthRecord> findFilteredRecords(Long babyId, LocalDate fromDate, LocalDate toDate) {
        if (fromDate != null && toDate != null) {
            return growthRepository.findByBabyIdAndMeasurementDateBetweenOrderByMeasurementDateAscCreatedAtAsc(
                    babyId, fromDate, toDate);
        }
        if (fromDate != null) {
            return growthRepository.findByBabyIdAndMeasurementDateGreaterThanEqualOrderByMeasurementDateAscCreatedAtAsc(
                    babyId, fromDate);
        }
        if (toDate != null) {
            return growthRepository.findByBabyIdAndMeasurementDateLessThanEqualOrderByMeasurementDateAscCreatedAtAsc(
                    babyId, toDate);
        }
        return growthRepository.findByBabyIdOrderByMeasurementDateAscCreatedAtAsc(babyId);
    }

    private void validateMeasurementDate(Baby baby, LocalDate measurementDate) {
        if (measurementDate.isBefore(baby.getDateOfBirth())) {
            throw new BadRequestException("Measurement date cannot be before baby's date of birth");
        }
    }

    private void applyRequest(GrowthRecord record, GrowthRecordRequest request) {
        record.setMeasurementDate(request.measurementDate());
        record.setWeightKg(request.weightKg());
        record.setHeightCm(request.heightCm());
        record.setHeadCircumferenceCm(request.headCircumferenceCm());
        record.setNotes(trimToNull(request.notes()));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
