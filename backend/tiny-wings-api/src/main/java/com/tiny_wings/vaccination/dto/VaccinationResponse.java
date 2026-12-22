package com.tiny_wings.vaccination.dto;

import com.tiny_wings.vaccination.Vaccination;
import com.tiny_wings.vaccination.VaccinationStatus;
import java.time.Instant;
import java.time.LocalDate;

public record VaccinationResponse(
        Long id,
        Long babyId,
        String vaccineName,
        String doseLabel,
        LocalDate scheduledDate,
        LocalDate administrationDate,
        VaccinationStatus status,
        String provider,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static VaccinationResponse from(Vaccination vaccination, VaccinationStatus effectiveStatus) {
        return new VaccinationResponse(
                vaccination.getId(),
                vaccination.getBaby().getId(),
                vaccination.getVaccineName(),
                vaccination.getDoseLabel(),
                vaccination.getScheduledDate(),
                vaccination.getAdministrationDate(),
                effectiveStatus,
                vaccination.getProvider(),
                vaccination.getNotes(),
                vaccination.getCreatedAt(),
                vaccination.getUpdatedAt()
        );
    }
}
