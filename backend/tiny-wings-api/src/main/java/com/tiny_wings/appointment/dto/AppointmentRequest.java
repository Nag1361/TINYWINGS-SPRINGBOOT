package com.tiny_wings.appointment.dto;

import com.tiny_wings.appointment.AppointmentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record AppointmentRequest(
        @NotBlank(message = "Doctor name is required")
        @Size(min = 1, max = 150, message = "Doctor name must be between 1 and 150 characters")
        String doctorName,

        @Size(max = 120, message = "Specialty must not exceed 120 characters")
        String specialty,

        @Size(max = 150, message = "Clinic name must not exceed 150 characters")
        String clinicName,

        @Size(max = 255, message = "Location must not exceed 255 characters")
        String location,

        @NotNull(message = "Appointment date and time are required")
        Instant appointmentTime,

        @NotBlank(message = "Reason for visit is required")
        @Size(min = 1, max = 255, message = "Reason must be between 1 and 255 characters")
        String reason,

        AppointmentStatus status,

        @Size(max = 2000, message = "Notes must not exceed 2000 characters")
        String notes
) {}
