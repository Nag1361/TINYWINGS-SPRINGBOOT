package com.tiny_wings.vaccination.dto;

import java.util.List;

public record VaccinationSummaryResponse(
        Long babyId,
        long totalCount,
        long scheduledCount,
        long completedCount,
        long overdueCount,
        long cancelledCount,
        List<VaccinationResponse> upcomingDoses,
        List<VaccinationResponse> overdueDoses
) {}
