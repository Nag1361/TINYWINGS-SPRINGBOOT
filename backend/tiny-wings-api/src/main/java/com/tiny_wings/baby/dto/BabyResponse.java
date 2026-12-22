package com.tiny_wings.baby.dto;

import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabySex;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

public record BabyResponse(
        Long id,
        Long parentId,
        String name,
        LocalDate dateOfBirth,
        long ageMonths,
        String ageSummary,
        BabySex sex,
        BigDecimal birthWeightKg,
        BigDecimal birthHeightCm,
        String bloodGroup,
        boolean hasPhoto,
        String photoUrl,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static BabyResponse from(Baby baby) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate dob = baby.getDateOfBirth();
        long ageMonths = dob.isAfter(today) ? 0 : ChronoUnit.MONTHS.between(dob, today);
        String ageSummary = formatAgeSummary(dob, today);
        boolean hasPhoto = baby.getPhotoKey() != null && !baby.getPhotoKey().isBlank();
        String photoUrl = hasPhoto ? "/api/v1/babies/" + baby.getId() + "/photo" : null;

        return new BabyResponse(
                baby.getId(),
                baby.getParent().getId(),
                baby.getName(),
                dob,
                ageMonths,
                ageSummary,
                baby.getSex(),
                baby.getBirthWeightKg(),
                baby.getBirthHeightCm(),
                baby.getBloodGroup(),
                hasPhoto,
                photoUrl,
                baby.getNotes(),
                baby.getCreatedAt(),
                baby.getUpdatedAt()
        );
    }

    private static String formatAgeSummary(LocalDate dob, LocalDate today) {
        if (dob.isAfter(today)) {
            return "Newborn";
        }
        Period period = Period.between(dob, today);
        if (period.getYears() > 0) {
            int years = period.getYears();
            int months = period.getMonths();
            String yearLabel = years == 1 ? "1 year" : years + " years";
            if (months == 0) {
                return yearLabel;
            }
            return yearLabel + " " + (months == 1 ? "1 month" : months + " months");
        }
        if (period.getMonths() > 0) {
            int months = period.getMonths();
            return months == 1 ? "1 month" : months + " months";
        }
        long days = ChronoUnit.DAYS.between(dob, today);
        if (days == 0) {
            return "Newborn";
        }
        return days == 1 ? "1 day" : days + " days";
    }
}
