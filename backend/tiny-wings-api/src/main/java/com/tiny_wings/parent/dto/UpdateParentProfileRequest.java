package com.tiny_wings.parent.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateParentProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
        String fullName,

        @Size(max = 30, message = "Phone number must not exceed 30 characters")
        String phone,

        @Size(max = 50, message = "Relationship must not exceed 50 characters")
        String relationshipToChild,

        @Pattern(regexp = "^(METRIC|IMPERIAL)$", message = "Preferred units must be METRIC or IMPERIAL")
        String preferredUnits,

        @Size(max = 64, message = "Timezone must not exceed 64 characters")
        String timezone,

        Boolean aiConsentGiven
) {}
