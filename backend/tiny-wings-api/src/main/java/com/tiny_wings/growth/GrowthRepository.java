package com.tiny_wings.growth;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GrowthRepository extends JpaRepository<GrowthRecord, Long> {

    List<GrowthRecord> findByBabyIdOrderByMeasurementDateAscCreatedAtAsc(Long babyId);

    List<GrowthRecord> findByBabyIdAndMeasurementDateBetweenOrderByMeasurementDateAscCreatedAtAsc(
            Long babyId,
            LocalDate fromDate,
            LocalDate toDate
    );

    List<GrowthRecord> findByBabyIdAndMeasurementDateGreaterThanEqualOrderByMeasurementDateAscCreatedAtAsc(
            Long babyId,
            LocalDate fromDate
    );

    List<GrowthRecord> findByBabyIdAndMeasurementDateLessThanEqualOrderByMeasurementDateAscCreatedAtAsc(
            Long babyId,
            LocalDate toDate
    );

    List<GrowthRecord> findByBabyIdOrderByMeasurementDateDescCreatedAtDesc(Long babyId);

    List<GrowthRecord> findByBabyIdOrderByMeasurementDateDescCreatedAtDesc(Long babyId, Pageable pageable);

    Optional<GrowthRecord> findTopByBabyIdOrderByMeasurementDateAscCreatedAtAsc(Long babyId);

    Optional<GrowthRecord> findByIdAndBabyId(Long id, Long babyId);

    long countByBabyId(Long babyId);
}
