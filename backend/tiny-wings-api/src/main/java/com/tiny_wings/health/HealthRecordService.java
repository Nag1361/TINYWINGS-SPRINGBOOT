package com.tiny_wings.health;

import static com.tiny_wings.common.util.TextUtils.trimToNull;

import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.health.dto.HealthRecordRequest;
import com.tiny_wings.health.dto.HealthRecordResponse;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HealthRecordService {

    private final HealthRecordRepository healthRecordRepository;
    private final BabyService babyService;

    public HealthRecordService(HealthRecordRepository healthRecordRepository, BabyService babyService) {
        this.healthRecordRepository = healthRecordRepository;
        this.babyService = babyService;
    }

    @Transactional(readOnly = true)
    public List<HealthRecordResponse> list(
            Long babyId,
            HealthRecordCategory category,
            LocalDate fromDate,
            LocalDate toDate,
            String search
    ) {
        babyService.requireOwnedBaby(babyId);
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BadRequestException("Start date cannot be after end date");
        }
        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);

        return healthRecordRepository.findByBabyIdOrderByRecordDateDescCreatedAtDesc(babyId)
                .stream()
                .filter(r -> category == null || r.getCategory() == category)
                .filter(r -> fromDate == null || !r.getRecordDate().isBefore(fromDate))
                .filter(r -> toDate == null || !r.getRecordDate().isAfter(toDate))
                .filter(r -> query.isEmpty() || matchesQuery(r, query))
                .map(HealthRecordResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public HealthRecordResponse get(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        return HealthRecordResponse.from(findOwned(babyId, id));
    }

    @Transactional
    public HealthRecordResponse create(Long babyId, HealthRecordRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        HealthRecord record = new HealthRecord();
        record.setBaby(baby);
        applyRequest(record, baby, request);
        return HealthRecordResponse.from(healthRecordRepository.save(record));
    }

    @Transactional
    public HealthRecordResponse update(Long babyId, Long id, HealthRecordRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        HealthRecord record = findOwned(babyId, id);
        applyRequest(record, baby, request);
        return HealthRecordResponse.from(healthRecordRepository.save(record));
    }

    @Transactional
    public void delete(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        HealthRecord record = findOwned(babyId, id);
        healthRecordRepository.delete(record);
    }

    @Transactional(readOnly = true)
    public List<HealthRecordResponse> getRecent(Long babyId, int limit) {
        return healthRecordRepository.findByBabyIdOrderByRecordDateDescCreatedAtDesc(babyId)
                .stream()
                .limit(limit)
                .map(HealthRecordResponse::from)
                .toList();
    }

    private HealthRecord findOwned(Long babyId, Long id) {
        return healthRecordRepository.findByIdAndBabyId(id, babyId)
                .orElseThrow(() -> new ResourceNotFoundException("Health record not found"));
    }

    private void applyRequest(HealthRecord record, Baby baby, HealthRecordRequest request) {
        if (request.recordDate().isBefore(baby.getDateOfBirth())) {
            throw new BadRequestException("Record date cannot be before baby's date of birth");
        }
        record.setCategory(request.category());
        record.setTitle(request.title().trim());
        record.setDescription(trimToNull(request.description()));
        record.setRecordDate(request.recordDate());
        record.setProvider(trimToNull(request.provider()));
        record.setMedicationName(trimToNull(request.medicationName()));
        record.setClinicianInstructions(trimToNull(request.clinicianInstructions()));
        record.setStatus(request.status() != null ? request.status() : HealthRecordStatus.ACTIVE);
        record.setNotes(trimToNull(request.notes()));
    }

    private boolean matchesQuery(HealthRecord r, String query) {
        return containsIgnoreCase(r.getTitle(), query)
                || containsIgnoreCase(r.getDescription(), query)
                || containsIgnoreCase(r.getProvider(), query)
                || containsIgnoreCase(r.getMedicationName(), query);
    }

    private boolean containsIgnoreCase(String value, String query) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(query);
    }
}
