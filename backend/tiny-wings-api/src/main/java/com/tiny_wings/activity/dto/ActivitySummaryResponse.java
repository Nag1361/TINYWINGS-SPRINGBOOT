package com.tiny_wings.activity.dto;

import java.time.LocalDate;
import java.util.List;

public record ActivitySummaryResponse(
        Long babyId,
        LocalDate date,
        long totalActivities,
        int totalSleepMinutes,
        long feedingCount,
        long diaperCount,
        long bathCount,
        int playMinutes,
        List<DailyActivityBreakdown> weeklyBreakdown,
        List<ActivityResponse> recentActivities
) {
    public record DailyActivityBreakdown(
            LocalDate date,
            int sleepMinutes,
            long feedingCount,
            long diaperCount
    ) {}
}
