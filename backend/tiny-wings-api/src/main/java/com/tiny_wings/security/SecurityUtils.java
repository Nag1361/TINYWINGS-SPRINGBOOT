package com.tiny_wings.security;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static AuthenticatedUser currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof AuthenticatedUser user)) {
            throw new AuthenticationCredentialsNotFoundException("No authenticated user session found");
        }
        return user;
    }

    public static Long currentParentId() {
        Long parentId = currentUser().getParentId();
        if (parentId == null) {
            throw new AccessDeniedException("Parent profile required for family care resources");
        }
        return parentId;
    }

    public static Long currentUserId() {
        return currentUser().getUserId();
    }
}
