package com.tiny_wings.vaccination;

import static com.tiny_wings.common.util.TextUtils.trimToNull;

import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.vaccination.dto.VaccinationRequest;
import com.tiny_wings.vaccination.dto.VaccinationResponse;
import com.tiny_wings.vaccination.dto.VaccinationStatusRequest;
import com.tiny_wings.vaccination.dto.VaccinationSummaryResponse;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VaccinationService {

    private final VaccinationRepository vaccinationRepository;
    private final BabyService babyService;

    public VaccinationService(VaccinationRepository vaccinationRepository, BabyService babyService) {
        this.vaccinationRepository = vaccinationRepository;
        this.babyService = babyService;
    }

    @Transactional(readOnly = true)
    public List<VaccinationResponse> list(Long babyId, VaccinationStatus statusFilter, String search) {
        babyService.requireOwnedBaby(babyId);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);

        return vaccinationRepository.findByBabyIdOrderByScheduledDateAscCreatedAtAsc(babyId)
                .stream()
                .map(v -> VaccinationResponse.from(v, deriveEffectiveStatus(v, today)))
                .filter(dto -> statusFilter == null || dto.status() == statusFilter)
                .filter(dto -> query.isEmpty() || matchesSearch(dto, query))
                .toList();
    }

    @Transactional(readOnly = true)
    public VaccinationResponse get(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        Vaccination vaccination = findOwnedRecord(babyId, id);
        return VaccinationResponse.from(vaccination, deriveEffectiveStatus(vaccination, LocalDate.now(ZoneOffset.UTC)));
    }

    @Transactional
    public VaccinationResponse create(Long babyId, VaccinationRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Vaccination vaccination = new Vaccination();
        vaccination.setBaby(baby);
        applyRequest(vaccination, baby, request);
        Vaccination saved = vaccinationRepository.save(vaccination);
        return VaccinationResponse.from(saved, deriveEffectiveStatus(saved, LocalDate.now(ZoneOffset.UTC)));
    }

    @Transactional
    public VaccinationResponse update(Long babyId, Long id, VaccinationRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Vaccination vaccination = findOwnedRecord(babyId, id);
        applyRequest(vaccination, baby, request);
        Vaccination saved = vaccinationRepository.save(vaccination);
        return VaccinationResponse.from(saved, deriveEffectiveStatus(saved, LocalDate.now(ZoneOffset.UTC)));
    }

    @Transactional
    public VaccinationResponse updateStatus(Long babyId, Long id, VaccinationStatusRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Vaccination vaccination = findOwnedRecord(babyId, id);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        switch (request.status()) {
            case COMPLETED -> {
                LocalDate adminDate = request.administrationDate() != null ? request.administrationDate() : today;
                validateAdministrationDate(baby, adminDate, today);
                vaccination.setStatus(VaccinationStatus.COMPLETED);
                vaccination.setAdministrationDate(adminDate);
            }
            case CANCELLED -> {
                vaccination.setStatus(VaccinationStatus.CANCELLED);
                vaccination.setAdministrationDate(null);
            }
            case SCHEDULED -> {
                vaccination.setAdministrationDate(null);
                vaccination.setStatus(
                        vaccination.getScheduledDate().isBefore(today)
                                ? VaccinationStatus.OVERDUE
                                : VaccinationStatus.SCHEDULED
                );
            }
            case OVERDUE -> {
                if (!vaccination.getScheduledDate().isBefore(today)) {
                    throw new BadRequestException("Only past-due uncompleted vaccinations can be overdue");
                }
                vaccination.setAdministrationDate(null);
                vaccination.setStatus(VaccinationStatus.OVERDUE);
            }
        }

        if (request.notes() != null) {
            vaccination.setNotes(trimToNull(request.notes()));
        }

        Vaccination saved = vaccinationRepository.save(vaccination);
        return VaccinationResponse.from(saved, deriveEffectiveStatus(saved, today));
    }

    @Transactional
    public void delete(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        Vaccination vaccination = findOwnedRecord(babyId, id);
        vaccinationRepository.delete(vaccination);
    }

    @Transactional(readOnly = true)
    public VaccinationSummaryResponse getSummary(Long babyId) {
        babyService.requireOwnedBaby(babyId);
        return buildSummary(babyId);
    }

    public VaccinationSummaryResponse buildSummary(Long babyId) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        List<VaccinationResponse> all = vaccinationRepository.findByBabyIdOrderByScheduledDateAscCreatedAtAsc(babyId)
                .stream()
                .map(v -> VaccinationResponse.from(v, deriveEffectiveStatus(v, today)))
                .toList();

        long scheduled = all.stream().filter(v -> v.status() == VaccinationStatus.SCHEDULED).count();
        long completed = all.stream().filter(v -> v.status() == VaccinationStatus.COMPLETED).count();
        long overdue = all.stream().filter(v -> v.status() == VaccinationStatus.OVERDUE).count();
        long cancelled = all.stream().filter(v -> v.status() == VaccinationStatus.CANCELLED).count();

        List<VaccinationResponse> upcomingDoses = all.stream()
                .filter(v -> v.status() == VaccinationStatus.SCHEDULED)
                .limit(5)
                .toList();

        List<VaccinationResponse> overdueDoses = all.stream()
                .filter(v -> v.status() == VaccinationStatus.OVERDUE)
                .limit(5)
                .toList();

        return new VaccinationSummaryResponse(
                babyId,
                all.size(),
                scheduled,
                completed,
                overdue,
                cancelled,
                upcomingDoses,
                overdueDoses
        );
    }

    public VaccinationStatus deriveEffectiveStatus(Vaccination vaccination, LocalDate today) {
        if (vaccination.getStatus() == VaccinationStatus.COMPLETED
                || vaccination.getStatus() == VaccinationStatus.CANCELLED) {
            return vaccination.getStatus();
        }
        return vaccination.getScheduledDate().isBefore(today)
                ? VaccinationStatus.OVERDUE
                : VaccinationStatus.SCHEDULED;
    }

    private Vaccination findOwnedRecord(Long babyId, Long id) {
        return vaccinationRepository.findByIdAndBabyId(id, babyId)
                .orElseThrow(() -> new ResourceNotFoundException("Vaccination record not found"));
    }

    private void applyRequest(Vaccination vaccination, Baby baby, VaccinationRequest request) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        if (request.scheduledDate().isBefore(baby.getDateOfBirth())) {
            throw new BadRequestException("Scheduled date cannot be before baby's date of birth");
        }

        VaccinationStatus requestedStatus = request.status() != null
                ? request.status()
                : VaccinationStatus.SCHEDULED;

        if (requestedStatus == VaccinationStatus.OVERDUE && !request.scheduledDate().isBefore(today)) {
            throw new BadRequestException("Only past-due uncompleted vaccinations can be marked overdue");
        }

        vaccination.setVaccineName(request.vaccineName().trim());
        vaccination.setDoseLabel(trimToNull(request.doseLabel()));
        vaccination.setScheduledDate(request.scheduledDate());
        vaccination.setProvider(trimToNull(request.provider()));
        vaccination.setNotes(trimToNull(request.notes()));

        if (requestedStatus == VaccinationStatus.COMPLETED) {
            LocalDate adminDate = request.administrationDate() != null ? request.administrationDate() : today;
            validateAdministrationDate(baby, adminDate, today);
            vaccination.setStatus(VaccinationStatus.COMPLETED);
            vaccination.setAdministrationDate(adminDate);
        } else if (requestedStatus == VaccinationStatus.CANCELLED) {
            vaccination.setStatus(VaccinationStatus.CANCELLED);
            vaccination.setAdministrationDate(null);
        } else {
            vaccination.setAdministrationDate(null);
            vaccination.setStatus(
                    request.scheduledDate().isBefore(today)
                            ? VaccinationStatus.OVERDUE
                            : VaccinationStatus.SCHEDULED
            );
        }
    }

    private void validateAdministrationDate(Baby baby, LocalDate adminDate, LocalDate today) {
        if (adminDate.isAfter(today)) {
            throw new BadRequestException("Administration date cannot be in the future");
        }
        if (adminDate.isBefore(baby.getDateOfBirth())) {
            throw new BadRequestException("Administration date cannot be before baby's date of birth");
        }
    }

    private boolean matchesSearch(VaccinationResponse dto, String query) {
        return (dto.vaccineName() != null && dto.vaccineName().toLowerCase(Locale.ROOT).contains(query))
                || (dto.doseLabel() != null && dto.doseLabel().toLowerCase(Locale.ROOT).contains(query))
                || (dto.provider() != null && dto.provider().toLowerCase(Locale.ROOT).contains(query));
    }
}
