package com.tiny_wings.parent;

import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.parent.dto.ParentProfileResponse;
import com.tiny_wings.parent.dto.UpdateParentProfileRequest;
import com.tiny_wings.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ParentService {

    private final ParentRepository parentRepository;

    public ParentService(ParentRepository parentRepository) {
        this.parentRepository = parentRepository;
    }

    @Transactional(readOnly = true)
    public ParentProfileResponse getCurrentProfile() {
        Parent parent = getCurrentParentEntity();
        return ParentProfileResponse.from(parent);
    }

    @Transactional
    public ParentProfileResponse updateCurrentProfile(UpdateParentProfileRequest request) {
        Parent parent = getCurrentParentEntity();
        parent.setFullName(request.fullName().trim());
        parent.setPhone(trimToNull(request.phone()));
        parent.setRelationshipToChild(trimToNull(request.relationshipToChild()));
        if (request.preferredUnits() != null && !request.preferredUnits().isBlank()) {
            parent.setPreferredUnits(request.preferredUnits().trim().toUpperCase());
        }
        if (request.timezone() != null && !request.timezone().isBlank()) {
            parent.setTimezone(request.timezone().trim());
        }
        if (request.aiConsentGiven() != null) {
            parent.setAiConsentGiven(request.aiConsentGiven());
        }
        Parent saved = parentRepository.save(parent);
        return ParentProfileResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public Parent getCurrentParentEntity() {
        Long userId = SecurityUtils.currentUserId();
        return parentRepository.findByUserIdWithUser(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Parent profile not found"));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
