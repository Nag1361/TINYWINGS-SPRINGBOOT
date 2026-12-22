package com.tiny_wings.appointment;

import static com.tiny_wings.common.util.TextUtils.trimToNull;

import com.tiny_wings.appointment.dto.AppointmentRequest;
import com.tiny_wings.appointment.dto.AppointmentResponse;
import com.tiny_wings.appointment.dto.AppointmentStatusRequest;
import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyService;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final BabyService babyService;

    public AppointmentService(AppointmentRepository appointmentRepository, BabyService babyService) {
        this.appointmentRepository = appointmentRepository;
        this.babyService = babyService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> list(Long babyId, AppointmentStatus status, String search) {
        babyService.requireOwnedBaby(babyId);
        String query = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);

        return appointmentRepository.findByBabyIdOrderByAppointmentTimeAscCreatedAtAsc(babyId)
                .stream()
                .filter(a -> status == null || a.getStatus() == status)
                .filter(a -> query.isEmpty() || matchesSearch(a, query))
                .map(AppointmentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> upcoming(Long babyId, int limit) {
        babyService.requireOwnedBaby(babyId);
        return listUpcoming(babyId, limit);
    }

    public List<AppointmentResponse> listUpcoming(Long babyId, int limit) {
        Instant now = Instant.now();
        return appointmentRepository.findByBabyIdOrderByAppointmentTimeAscCreatedAtAsc(babyId)
                .stream()
                .filter(a -> a.getStatus() == AppointmentStatus.SCHEDULED
                        || a.getStatus() == AppointmentStatus.RESCHEDULED)
                .filter(a -> !a.getAppointmentTime().isBefore(now.minusSeconds(300)))
                .limit(limit)
                .map(AppointmentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponse get(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        return AppointmentResponse.from(findOwned(babyId, id));
    }

    @Transactional
    public AppointmentResponse create(Long babyId, AppointmentRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Appointment appointment = new Appointment();
        appointment.setBaby(baby);
        applyRequest(appointment, baby, request);
        return AppointmentResponse.from(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse update(Long babyId, Long id, AppointmentRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Appointment appointment = findOwned(babyId, id);
        applyRequest(appointment, baby, request);
        return AppointmentResponse.from(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse updateStatus(Long babyId, Long id, AppointmentStatusRequest request) {
        Baby baby = babyService.requireOwnedBaby(babyId);
        Appointment appointment = findOwned(babyId, id);

        if (request.status() == AppointmentStatus.RESCHEDULED) {
            if (request.appointmentTime() == null) {
                throw new BadRequestException("New appointment date and time are required when rescheduling");
            }
            validateAppointmentTime(baby, request.appointmentTime());
            appointment.setAppointmentTime(request.appointmentTime());
        } else if (request.appointmentTime() != null) {
            validateAppointmentTime(baby, request.appointmentTime());
            appointment.setAppointmentTime(request.appointmentTime());
        }

        appointment.setStatus(request.status());
        if (request.notes() != null) {
            appointment.setNotes(trimToNull(request.notes()));
        }
        return AppointmentResponse.from(appointmentRepository.save(appointment));
    }

    @Transactional
    public void delete(Long babyId, Long id) {
        babyService.requireOwnedBaby(babyId);
        Appointment appointment = findOwned(babyId, id);
        appointmentRepository.delete(appointment);
    }

    private Appointment findOwned(Long babyId, Long id) {
        return appointmentRepository.findByIdAndBabyId(id, babyId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
    }

    private void applyRequest(Appointment appointment, Baby baby, AppointmentRequest request) {
        validateAppointmentTime(baby, request.appointmentTime());
        appointment.setDoctorName(request.doctorName().trim());
        appointment.setSpecialty(trimToNull(request.specialty()));
        appointment.setClinicName(trimToNull(request.clinicName()));
        appointment.setLocation(trimToNull(request.location()));
        appointment.setAppointmentTime(request.appointmentTime());
        appointment.setReason(request.reason().trim());
        appointment.setStatus(request.status() != null ? request.status() : AppointmentStatus.SCHEDULED);
        appointment.setNotes(trimToNull(request.notes()));
    }

    private void validateAppointmentTime(Baby baby, Instant appointmentTime) {
        Instant minTime = baby.getDateOfBirth().atStartOfDay(ZoneOffset.UTC).toInstant();
        if (appointmentTime.isBefore(minTime)) {
            throw new BadRequestException("Appointment time cannot be before baby's date of birth");
        }
    }

    private boolean matchesSearch(Appointment a, String query) {
        return containsIgnoreCase(a.getDoctorName(), query)
                || containsIgnoreCase(a.getSpecialty(), query)
                || containsIgnoreCase(a.getClinicName(), query)
                || containsIgnoreCase(a.getReason(), query);
    }

    private boolean containsIgnoreCase(String value, String query) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(query);
    }
}
