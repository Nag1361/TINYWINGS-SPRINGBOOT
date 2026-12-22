package com.tiny_wings.appointment.dto;

import com.tiny_wings.appointment.Appointment;
import com.tiny_wings.appointment.AppointmentStatus;
import java.time.Instant;

public record AppointmentResponse(
        Long id,
        Long babyId,
        String doctorName,
        String specialty,
        String clinicName,
        String location,
        Instant appointmentTime,
        String reason,
        AppointmentStatus status,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static AppointmentResponse from(Appointment a) {
        return new AppointmentResponse(
                a.getId(),
                a.getBaby().getId(),
                a.getDoctorName(),
                a.getSpecialty(),
                a.getClinicName(),
                a.getLocation(),
                a.getAppointmentTime(),
                a.getReason(),
                a.getStatus(),
                a.getNotes(),
                a.getCreatedAt(),
                a.getUpdatedAt()
        );
    }
}
