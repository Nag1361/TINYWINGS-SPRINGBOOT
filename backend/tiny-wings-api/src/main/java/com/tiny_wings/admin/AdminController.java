package com.tiny_wings.admin;

import com.tiny_wings.ai.AiMetricsService;
import com.tiny_wings.ai.AiMetricsService.AiOperationalStats;
import com.tiny_wings.ai.AiProperties;
import com.tiny_wings.common.response.ApiResponse;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminDashboardService dashboardService;
    private final AdminAuditService auditService;
    private final AiMetricsService aiMetricsService;
    private final AiProperties aiProperties;

    public AdminController(
            AdminDashboardService dashboardService,
            AdminAuditService auditService,
            AiMetricsService aiMetricsService,
            AiProperties aiProperties
    ) {
        this.dashboardService = dashboardService;
        this.auditService = auditService;
        this.aiMetricsService = aiMetricsService;
        this.aiProperties = aiProperties;
    }

    @GetMapping("/overview")
    public ApiResponse<AdminOverviewDto> overview() {
        return ApiResponse.ok(dashboardService.getOverview());
    }

    @GetMapping("/audit-logs")
    public ApiResponse<List<AdminAuditLogDto>> auditLogs() {
        return ApiResponse.ok(auditService.listRecent());
    }

    @GetMapping("/ai-stats")
    public ApiResponse<AiOperationalStats> aiStats() {
        return ApiResponse.ok(aiMetricsService.snapshot(aiProperties));
    }
}
