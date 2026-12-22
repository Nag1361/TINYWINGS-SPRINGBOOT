package com.tiny_wings.milestone.dto;

import com.tiny_wings.milestone.MilestoneCategory;
import java.util.List;

public record MilestoneSummaryResponse(
        Long babyId,
        long totalCount,
        long plannedCount,
        long inProgressCount,
        long achievedCount,
        List<CategoryProgress> byCategory,
        List<MilestoneResponse> recentAchieved
) {
    public record CategoryProgress(
            MilestoneCategory category,
            long total,
            long achieved
    ) {}
}
