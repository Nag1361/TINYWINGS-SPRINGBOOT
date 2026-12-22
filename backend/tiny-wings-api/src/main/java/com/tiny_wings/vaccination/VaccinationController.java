package com.tiny_wings.vaccination;

import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.vaccination.dto.VaccinationRequest;
import com.tiny_wings.vaccination.dto.VaccinationResponse;
import com.tiny_wings.vaccination.dto.VaccinationStatusRequest;
import com.tiny_wings.vaccination.dto.VaccinationSummaryResponse;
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
@RequestMapping("/api/v1/babies/{babyId}/vaccinations")
public class VaccinationController {

    private final VaccinationService vaccinationService;

    public VaccinationController(VaccinationService vaccinationService) {
        this.vaccinationService = vaccinationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<VaccinationResponse>>> list(
            @PathVariable Long babyId,
            @RequestParam(required = false) VaccinationStatus status,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(ApiResponse.ok(vaccinationService.list(babyId, status, search)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<VaccinationResponse>> create(
            @PathVariable Long babyId,
            @Valid @RequestBody VaccinationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Vaccination added", vaccinationService.create(babyId, request)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VaccinationResponse>> get(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(vaccinationService.get(babyId, id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<VaccinationResponse>> update(
            @PathVariable Long babyId,
            @PathVariable Long id,
            @Valid @RequestBody VaccinationRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.ok("Vaccination updated", vaccinationService.update(babyId, id, request)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<VaccinationResponse>> updateStatus(
            @PathVariable Long babyId,
            @PathVariable Long id,
            @Valid @RequestBody VaccinationStatusRequest request
    ) {
        return ResponseEntity.ok(
                ApiResponse.ok("Vaccination status updated", vaccinationService.updateStatus(babyId, id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        vaccinationService.delete(babyId, id);
        return ResponseEntity.ok(ApiResponse.ok("Vaccination deleted", null));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<VaccinationSummaryResponse>> summary(@PathVariable Long babyId) {
        return ResponseEntity.ok(ApiResponse.ok(vaccinationService.getSummary(babyId)));
    }
}
