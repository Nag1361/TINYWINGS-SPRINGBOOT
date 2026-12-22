package com.tiny_wings.growth.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record GrowthSummaryResponse(
        Long babyId,
        long totalRecords,
        GrowthRecordResponse latestRecord,
        GrowthRecordResponse previousRecord,
        BigDecimal latestWeightKg,
        BigDecimal latestHeightCm,
        BigDecimal latestHeadCircumferenceCm,
        LocalDate latestHeadCircumferenceDate,
        BigDecimal weightChangeKg,
        BigDecimal heightChangeCm,
        BigDecimal headCircumferenceChangeCm,
        BigDecimal weightChangeSinceBirthKg,
        BigDecimal heightChangeSinceBirthCm,
        LocalDate firstMeasurementDate,
        LocalDate latestMeasurementDate
) {}
