package com.tiny_wings.vaccination;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VaccinationRepository extends JpaRepository<Vaccination, Long> {
    List<Vaccination> findByBabyIdOrderByScheduledDateAscCreatedAtAsc(Long babyId);

    Optional<Vaccination> findByIdAndBabyId(Long id, Long babyId);

    long countByBabyId(Long babyId);

    long countByBabyIdAndStatus(Long babyId, VaccinationStatus status);

    long countByBabyIdAndStatusInAndScheduledDateGreaterThanEqual(
            Long babyId,
            Collection<VaccinationStatus> statuses,
            LocalDate date
    );

    long countByBabyIdAndStatusInAndScheduledDateLessThan(
            Long babyId,
            Collection<VaccinationStatus> statuses,
            LocalDate date
    );

    List<Vaccination> findByBabyIdAndStatusInAndScheduledDateGreaterThanEqualOrderByScheduledDateAsc(
            Long babyId,
            Collection<VaccinationStatus> statuses,
            LocalDate date,
            Pageable pageable
    );

    List<Vaccination> findByBabyIdAndStatusInAndScheduledDateLessThanOrderByScheduledDateAsc(
            Long babyId,
            Collection<VaccinationStatus> statuses,
            LocalDate date,
            Pageable pageable
    );
}
