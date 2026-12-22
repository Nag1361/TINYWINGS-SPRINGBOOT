package com.tiny_wings.milestone;

import static com.tiny_wings.common.util.TextUtils.trimToNull;

import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.milestone.dto.MilestoneRequest;
import com.tiny_wings.milestone.dto.MilestoneResponse;
import com.tiny_wings.milestone.dto.MilestoneStatusRequest;
import com.tiny_wings.milestone.dto.MilestoneSummaryResponse;
import com.tiny_wings.milestone.dto.MilestoneSummaryResponse.CategoryProgress;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MilestoneService {

    private final MilestoneRepository milestoneRepository;
    private final BabyService babyService;

    public MilestoneService(MilestoneRepository milestoneRepository, BabyService babyService) {
        this.milestoneRepository = milestoneRepository;
        this.babyService = babyService;
    }

    @Transactional(readOnly = true)
    public List<MilestoneResponse> list(Long babyId, MilestoneCategory category, MilestoneStatus status) {
        babyService.requireOwnedBaby(babyId);
        return milestoneRepository.findByBabyIdOrderByCreatedAtDesc(babyId)
                .stream()
                .filter(m -> category == null || m.getCategory() == category)
                .filter(m -> status == null || m.getStatus() == status)
                .map(MilestoneResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public MilestoneResponse get(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        return MilestoneResponse.from(findOwned(babyId, id));
    }

    @Transactional
    public MilestoneResponse create(Long babyId, MilestoneRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Milestone milestone = new Milestone();
        milestone.setBaby(baby);
        applyRequest(milestone, baby, request);
        return MilestoneResponse.from(milestoneRepository.save(milestone));
    }

    @Transactional
    public MilestoneResponse update(Long babyId, Long id, MilestoneRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Milestone milestone = findOwned(babyId, id);
        applyRequest(milestone, baby, request);
        return MilestoneResponse.from(milestoneRepository.save(milestone));
    }

    @Transactional
    public MilestoneResponse updateStatus(Long babyId, Long id, MilestoneStatusRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Milestone milestone = findOwned(babyId, id);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        milestone.setStatus(request.status());
        if (request.status() == MilestoneStatus.ACHIEVED) {
            LocalDate achievedDate = request.achievedDate() != null ? request.achievedDate() : today;
            validateAchievedDate(baby, achievedDate, today);
            milestone.setAchievedDate(achievedDate);
        } else {
            milestone.setAchievedDate(null);
        }

        if (request.notes() != null) {
            milestone.setNotes(trimToNull(request.notes()));
        }
        return MilestoneResponse.from(milestoneRepository.save(milestone));
    }

    @Transactional
    public void delete(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        Milestone milestone = findOwned(babyId, id);
        milestoneRepository.delete(milestone);
    }

    @Transactional(readOnly = true)
    public MilestoneSummaryResponse getSummary(Long babyId) {
        babyService.requireOwnedBaby(babyId);
        return buildSummary(babyId);
    }

    public MilestoneSummaryResponse buildSummary(Long babyId) {
        List<Milestone> all = milestoneRepository.findByBabyIdOrderByCreatedAtDesc(babyId);
        long planned = all.stream().filter(m -> m.getStatus() == MilestoneStatus.PLANNED).count();
        long inProgress = all.stream().filter(m -> m.getStatus() == MilestoneStatus.IN_PROGRESS).count();
        long achieved = all.stream().filter(m -> m.getStatus() == MilestoneStatus.ACHIEVED).count();

        List<CategoryProgress> byCategory = Arrays.stream(MilestoneCategory.values())
                .map(cat -> new CategoryProgress(
                        cat,
                        all.stream().filter(m -> m.getCategory() == cat).count(),
                        all.stream().filter(m -> m.getCategory() == cat && m.getStatus() == MilestoneStatus.ACHIEVED).count()
                ))
                .toList();

        List<MilestoneResponse> recentAchieved = all.stream()
                .filter(m -> m.getStatus() == MilestoneStatus.ACHIEVED)
                .sorted(Comparator.comparing(
                        Milestone::getAchievedDate,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ).thenComparing(Milestone::getCreatedAt, Comparator.reverseOrder()))
                .limit(5)
                .map(MilestoneResponse::from)
                .toList();

        return new MilestoneSummaryResponse(
                babyId,
                all.size(),
                planned,
                inProgress,
                achieved,
                byCategory,
                recentAchieved
        );
    }

    private Milestone findOwned(Long babyId, Long id) {
        return milestoneRepository.findByIdAndBabyId(id, babyId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found"));
    }

    private void applyRequest(Milestone milestone, Baby baby, MilestoneRequest request) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        if (request.targetDate() != null && request.targetDate().isBefore(baby.getDateOfBirth())) {
            throw new BadRequestException("Target date cannot be before baby's date of birth");
        }

        MilestoneStatus status = request.status() != null ? request.status() : MilestoneStatus.PLANNED;
        milestone.setTitle(request.title().trim());
        milestone.setCategory(request.category());
        milestone.setDescription(trimToNull(request.description()));
        milestone.setTargetDate(request.targetDate());
        milestone.setStatus(status);
        milestone.setNotes(trimToNull(request.notes()));

        if (status == MilestoneStatus.ACHIEVED) {
            LocalDate achievedDate = request.achievedDate() != null ? request.achievedDate() : today;
            validateAchievedDate(baby, achievedDate, today);
            milestone.setAchievedDate(achievedDate);
        } else {
            milestone.setAchievedDate(null);
        }
    }

    private void validateAchievedDate(Baby baby, LocalDate achievedDate, LocalDate today) {
        if (achievedDate.isAfter(today)) {
            throw new BadRequestException("Achieved date cannot be in the future");
        }
        if (achievedDate.isBefore(baby.getDateOfBirth())) {
            throw new BadRequestException("Achieved date cannot be before baby's date of birth");
        }
    }
}
