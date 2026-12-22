package com.tiny_wings.milestone;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MilestoneRepository extends JpaRepository<Milestone, Long> {
    List<Milestone> findByBabyIdOrderByCreatedAtDesc(Long babyId);

    Optional<Milestone> findByIdAndBabyId(Long id, Long babyId);

    long countByBabyId(Long babyId);

    long countByBabyIdAndStatus(Long babyId, MilestoneStatus status);

    List<Milestone> findByBabyIdAndStatusOrderByAchievedDateDescCreatedAtDesc(
            Long babyId,
            MilestoneStatus status,
            Pageable pageable
    );
}
