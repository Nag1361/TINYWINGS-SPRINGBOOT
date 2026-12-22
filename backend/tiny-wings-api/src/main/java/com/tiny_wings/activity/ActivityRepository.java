package com.tiny_wings.activity;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityRepository extends JpaRepository<ActivityRecord, Long> {
    List<ActivityRecord> findByBabyIdOrderByStartTimeDescCreatedAtDesc(Long babyId);

    List<ActivityRecord> findByBabyIdOrderByStartTimeDescCreatedAtDesc(Long babyId, Pageable pageable);

    List<ActivityRecord> findByBabyIdAndStartTimeBetweenOrderByStartTimeDescCreatedAtDesc(
            Long babyId,
            Instant from,
            Instant to
    );

    Optional<ActivityRecord> findByIdAndBabyId(Long id, Long babyId);
}
