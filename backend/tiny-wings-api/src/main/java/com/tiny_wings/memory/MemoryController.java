package com.tiny_wings.memory;

import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.common.storage.StorageService.StoredResource;
import com.tiny_wings.memory.dto.MemoryRequest;
import com.tiny_wings.memory.dto.MemoryResponse;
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
@RequestMapping("/api/v1/babies/{babyId}/memories")
public class MemoryController {

    private final MemoryService memoryService;

    public MemoryController(MemoryService memoryService) {
        this.memoryService = memoryService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<MemoryResponse>>> list(
            @PathVariable Long babyId,
            @RequestParam(required = false) MemoryCategory category,
            @RequestParam(defaultValue = "desc") String sort
    ) {
        return ResponseEntity.ok(ApiResponse.ok(memoryService.list(babyId, category, sort)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<MemoryResponse>> create(
            @PathVariable Long babyId,
            @Valid @RequestBody MemoryRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Memory saved", memoryService.create(babyId, request)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MemoryResponse>> get(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(memoryService.get(babyId, id)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MemoryResponse>> update(
            @PathVariable Long babyId,
            @PathVariable Long id,
            @Valid @RequestBody MemoryRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Memory updated", memoryService.update(babyId, id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        memoryService.delete(babyId, id);
        return ResponseEntity.ok(ApiResponse.ok("Memory deleted", null));
    }

    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<MemoryResponse>> uploadImage(
            @PathVariable Long babyId,
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Image uploaded", memoryService.uploadImage(babyId, id, file)));
    }

    @GetMapping("/{id}/image")
    public ResponseEntity<Resource> getImage(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        StoredResource stored = memoryService.loadImage(babyId, id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(stored.contentType()))
                .cacheControl(CacheControl.maxAge(5, TimeUnit.MINUTES).cachePrivate())
                .body(stored.resource());
    }

    @DeleteMapping("/{id}/image")
    public ResponseEntity<ApiResponse<MemoryResponse>> deleteImage(
            @PathVariable Long babyId,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Image deleted", memoryService.deleteImage(babyId, id)));
    }
}
