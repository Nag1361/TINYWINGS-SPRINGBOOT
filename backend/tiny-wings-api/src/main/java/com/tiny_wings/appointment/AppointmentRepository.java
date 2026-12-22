package com.tiny_wings.appointment;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByBabyIdOrderByAppointmentTimeAscCreatedAtAsc(Long babyId);

    List<Appointment> findByBabyIdAndStatusInAndAppointmentTimeGreaterThanEqualOrderByAppointmentTimeAsc(
            Long babyId,
            Collection<AppointmentStatus> statuses,
            Instant appointmentTime,
            Pageable pageable
    );

    Optional<Appointment> findByIdAndBabyId(Long id, Long babyId);
}
