package com.tiny_wings.growth;

import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.growth.dto.GrowthRecordRequest;
import com.tiny_wings.growth.dto.GrowthRecordResponse;
import com.tiny_wings.growth.dto.GrowthSummaryResponse;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/babies/{babyId}/growth")
public class GrowthController {

    private final GrowthService growthService;

    public GrowthController(GrowthService growthService) {
        this.growthService = growthService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<GrowthRecordResponse>>> listGrowthRecords(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(ApiResponse.ok(growthService.getHistory(babyId, from, to)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<GrowthRecordResponse>> createGrowthRecord(
            @PathVariable Long babyId,
            @Valid @RequestBody GrowthRecordRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Growth measurement recorded", growthService.createRecord(babyId, request)));
    }

    @PutMapping("/{recordId}")
    public ResponseEntity<ApiResponse<GrowthRecordResponse>> updateGrowthRecord(
            @PathVariable Long babyId,
            @PathVariable Long recordId,
            @Valid @RequestBody GrowthRecordRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.ok("Growth measurement updated", growthService.updateRecord(babyId, recordId, request)));
    }

    @DeleteMapping("/{recordId}")
    public ResponseEntity<ApiResponse<Void>> deleteGrowthRecord(
            @PathVariable Long babyId,
            @PathVariable Long recordId
    ) {
        growthService.deleteRecord(babyId, recordId);
        return ResponseEntity.ok(ApiResponse.ok("Growth measurement deleted", null));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<GrowthSummaryResponse>> getGrowthSummary(@PathVariable Long babyId) {
        return ResponseEntity.ok(ApiResponse.ok(growthService.getSummary(babyId)));
    }
}
