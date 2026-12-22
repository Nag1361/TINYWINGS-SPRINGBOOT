package com.tiny_wings.health;

import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.health.dto.HealthRecordRequest;
import com.tiny_wings.health.dto.HealthRecordResponse;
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
@RequestMapping("/api/v1/babies/{babyId}/health-records")
public class HealthRecordController {

    private final HealthRecordService healthRecordService;

    public HealthRecordController(HealthRecordService healthRecordService) {
        this.healthRecordService = healthRecordService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<HealthRecordResponse>>> list(
            @PathVariable Long babyId,
            @RequestParam(required = false) HealthRecordCategory category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(
                ApiResponse.ok(healthRecordService.list(babyId, category, from, to, search)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<HealthRecordResponse>> create(
            @PathVariable Long babyId,
            @Valid @RequestBody HealthRecordRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Health record saved", healthRecordService.create(babyId, request)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HealthRecordResponse>> get(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(healthRecordService.get(babyId, id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<HealthRecordResponse>> update(
            @PathVariable Long babyId,
            @PathVariable Long id,
            @Valid @RequestBody HealthRecordRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.ok("Health record updated", healthRecordService.update(babyId, id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        healthRecordService.delete(babyId, id);
        return ResponseEntity.ok(ApiResponse.ok("Health record deleted", null));
    }
}
