package com.tiny_wings.activity;

import com.tiny_wings.activity.dto.ActivityRequest;
import com.tiny_wings.activity.dto.ActivityResponse;
import com.tiny_wings.activity.dto.ActivitySummaryResponse;
import com.tiny_wings.common.response.ApiResponse;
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
@RequestMapping("/api/v1/babies/{babyId}/activities")
public class ActivityController {

    private final ActivityService activityService;

    public ActivityController(ActivityService activityService) {
        this.activityService = activityService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ActivityResponse>>> list(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) ActivityType type
    ) {
        return ResponseEntity.ok(ApiResponse.ok(activityService.list(babyId, from, to, type)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ActivityResponse>> create(
            @PathVariable Long babyId,
            @Valid @RequestBody ActivityRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Activity logged", activityService.create(babyId, request)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ActivityResponse>> get(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(activityService.get(babyId, id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ActivityResponse>> update(
            @PathVariable Long babyId,
            @PathVariable Long id,
            @Valid @RequestBody ActivityRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.ok("Activity updated", activityService.update(babyId, id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        activityService.delete(babyId, id);
        return ResponseEntity.ok(ApiResponse.ok("Activity deleted", null));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<ActivitySummaryResponse>> summary(
            @PathVariable Long babyId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(ApiResponse.ok(activityService.getSummary(babyId, date)));
    }
}
