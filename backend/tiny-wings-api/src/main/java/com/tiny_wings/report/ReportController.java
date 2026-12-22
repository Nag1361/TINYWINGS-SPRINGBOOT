package com.tiny_wings.report;

import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.report.dto.ReportDtos.ActivityReport;
import com.tiny_wings.report.dto.ReportDtos.ComprehensiveReport;
import com.tiny_wings.report.dto.ReportDtos.GrowthReport;
import com.tiny_wings.report.dto.ReportDtos.MilestoneReport;
import com.tiny_wings.report.dto.ReportDtos.OverviewReport;
import com.tiny_wings.report.dto.ReportDtos.VaccinationReport;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/babies/{babyId}/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<OverviewReport>> overview(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getOverview(babyId, from, to)));
    }

    @GetMapping("/growth")
    public ResponseEntity<ApiResponse<GrowthReport>> growth(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getGrowthReport(babyId, from, to)));
    }

    @GetMapping("/vaccinations")
    public ResponseEntity<ApiResponse<VaccinationReport>> vaccinations(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getVaccinationReport(babyId, from, to)));
    }

    @GetMapping("/activities")
    public ResponseEntity<ApiResponse<ActivityReport>> activities(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getActivityReport(babyId, from, to)));
    }

    @GetMapping("/milestones")
    public ResponseEntity<ApiResponse<MilestoneReport>> milestones(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getMilestoneReport(babyId, from, to)));
    }

    @GetMapping("/comprehensive")
    public ResponseEntity<ApiResponse<ComprehensiveReport>> comprehensive(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.ok(reportService.getComprehensiveReport(babyId, from, to)));
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportCsv(
            @PathVariable Long babyId,
            @RequestParam(defaultValue = "comprehensive") String type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        String csv = reportService.exportCsv(babyId, type, from, to);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"tiny-wings-report.csv\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }
}
