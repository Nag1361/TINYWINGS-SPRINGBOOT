package com.tiny_wings.health;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HealthRecordRepository extends JpaRepository<HealthRecord, Long> {
    List<HealthRecord> findByBabyIdOrderByRecordDateDescCreatedAtDesc(Long babyId);
    List<HealthRecord> findByBabyIdOrderByRecordDateDescCreatedAtDesc(Long babyId, Pageable pageable);
    Optional<HealthRecord> findByIdAndBabyId(Long id, Long babyId);
    long countByBabyId(Long babyId);
}
