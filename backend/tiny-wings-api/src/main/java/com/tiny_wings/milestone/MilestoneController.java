package com.tiny_wings.milestone;

import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.milestone.dto.MilestoneRequest;
import com.tiny_wings.milestone.dto.MilestoneResponse;
import com.tiny_wings.milestone.dto.MilestoneStatusRequest;
import com.tiny_wings.milestone.dto.MilestoneSummaryResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/babies/{babyId}/milestones")
public class MilestoneController {

    private final MilestoneService milestoneService;

    public MilestoneController(MilestoneService milestoneService) {
        this.milestoneService = milestoneService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MilestoneResponse>>> list(
            @PathVariable Long babyId,
            @RequestParam(required = false) MilestoneCategory category,
            @RequestParam(required = false) MilestoneStatus status
    ) {
        return ResponseEntity.ok(ApiResponse.ok(milestoneService.list(babyId, category, status)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MilestoneResponse>> create(
            @PathVariable Long babyId,
            @Valid @RequestBody MilestoneRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Milestone added", milestoneService.create(babyId, request)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MilestoneResponse>> get(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(milestoneService.get(babyId, id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MilestoneResponse>> update(
            @PathVariable Long babyId,
            @PathVariable Long id,
            @Valid @RequestBody MilestoneRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.ok("Milestone updated", milestoneService.update(babyId, id, request)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<MilestoneResponse>> updateStatus(
            @PathVariable Long babyId,
            @PathVariable Long id,
            @Valid @RequestBody MilestoneStatusRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.ok("Milestone status updated", milestoneService.updateStatus(babyId, id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        milestoneService.delete(babyId, id);
        return ResponseEntity.ok(ApiResponse.ok("Milestone deleted", null));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<MilestoneSummaryResponse>> summary(@PathVariable Long babyId) {
        return ResponseEntity.ok(ApiResponse.ok(milestoneService.getSummary(babyId)));
    }
}
