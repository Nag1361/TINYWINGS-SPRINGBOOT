package com.tiny_wings.dashboard;

import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.dashboard.dto.DashboardSummaryResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/{babyId}")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> getDashboard(@PathVariable Long babyId) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getDashboard(babyId)));
    }
}
