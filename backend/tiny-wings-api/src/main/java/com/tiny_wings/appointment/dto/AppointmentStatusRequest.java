package com.tiny_wings.appointment.dto;

import com.tiny_wings.appointment.AppointmentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record AppointmentStatusRequest(
        @NotNull(message = "Appointment status is required")
        AppointmentStatus status,

        Instant appointmentTime,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
