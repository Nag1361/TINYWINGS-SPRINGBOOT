package com.tiny_wings.baby;

import com.tiny_wings.baby.dto.BabyRequest;
import com.tiny_wings.baby.dto.BabyResponse;
import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.common.storage.StorageService.StoredResource;
import jakarta.validation.Valid;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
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
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/babies")
public class BabyController {

    private final BabyService babyService;

    public BabyController(BabyService babyService) {
        this.babyService = babyService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<BabyResponse>>> listBabies() {
        return ResponseEntity.ok(ApiResponse.ok(babyService.listBabies()));
    }

    @GetMapping("/{babyId}")
    public ResponseEntity<ApiResponse<BabyResponse>> getBaby(@PathVariable Long babyId) {
        return ResponseEntity.ok(ApiResponse.ok(babyService.getBaby(babyId)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BabyResponse>> createBaby(@Valid @RequestBody BabyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Baby profile created", babyService.createBaby(request)));
    }

    @PutMapping("/{babyId}")
    public ResponseEntity<ApiResponse<BabyResponse>> updateBaby(
            @PathVariable Long babyId,
            @Valid @RequestBody BabyRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Baby profile updated", babyService.updateBaby(babyId, request)));
    }

    @DeleteMapping("/{babyId}")
    public ResponseEntity<ApiResponse<Void>> deleteBaby(@PathVariable Long babyId) {
        babyService.deleteBaby(babyId);
        return ResponseEntity.ok(ApiResponse.ok("Baby profile deleted", null));
    }

    @PostMapping(value = "/{babyId}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<BabyResponse>> uploadPhoto(
            @PathVariable Long babyId,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.ok("Photo updated", babyService.uploadPhoto(babyId, file)));
    }

    @GetMapping("/{babyId}/photo")
    public ResponseEntity<Resource> getPhoto(@PathVariable Long babyId) {
        StoredResource stored = babyService.loadPhoto(babyId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(stored.contentType()))
                .cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES).cachePrivate())
                .body(stored.resource());
    }

    @DeleteMapping("/{babyId}/photo")
    public ResponseEntity<ApiResponse<BabyResponse>> deletePhoto(@PathVariable Long babyId) {
        return ResponseEntity.ok(ApiResponse.ok("Photo removed", babyService.deletePhoto(babyId)));
    }
}
