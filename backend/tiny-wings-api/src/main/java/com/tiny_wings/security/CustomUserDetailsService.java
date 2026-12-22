package com.tiny_wings.security;

import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentRepository;
import com.tiny_wings.user.User;
import com.tiny_wings.user.UserRepository;
import com.tiny_wings.user.UserRole;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final ParentRepository parentRepository;

    public CustomUserDetailsService(
            UserRepository userRepository,
            ParentRepository parentRepository
    ) {
        this.userRepository = userRepository;
        this.parentRepository = parentRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        Parent parent = parentRepository.findByUserId(user.getId()).orElse(null);
        if (parent == null && user.getRole() == UserRole.PARENT) {
            throw new UsernameNotFoundException("Parent profile not found");
        }

        return new AuthenticatedUser(
                user.getId(),
                parent != null ? parent.getId() : null,
                user.getEmail(),
                user.getPasswordHash(),
                user.getRole(),
                user.isEnabled()
        );
    }
}
