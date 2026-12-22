package com.tiny_wings.parent;

import com.tiny_wings.common.response.ApiResponse;
import com.tiny_wings.parent.dto.ParentProfileResponse;
import com.tiny_wings.parent.dto.UpdateParentProfileRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/parents")
public class ParentController {

    private final ParentService parentService;

    public ParentController(ParentService parentService) {
        this.parentService = parentService;
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<ParentProfileResponse>> getProfile() {
        return ResponseEntity.ok(ApiResponse.ok(parentService.getCurrentProfile()));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<ParentProfileResponse>> updateProfile(
            @Valid @RequestBody UpdateParentProfileRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated", parentService.updateCurrentProfile(request)));
    }
}
