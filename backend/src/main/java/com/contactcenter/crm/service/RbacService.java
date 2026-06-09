package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.RbacDtos.*;
import com.contactcenter.crm.entity.*;
import com.contactcenter.crm.repository.UserPermissionRepository;
import com.contactcenter.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Set;
import java.util.stream.Collectors;

@Service("rbac")
@RequiredArgsConstructor
public class RbacService {
    private final UserRepository userRepository;
    private final UserPermissionRepository userPermissionRepository;

    private static final EnumMap<Role, Set<Permission>> ROLE_PERMISSIONS = new EnumMap<>(Role.class);

    static {
        ROLE_PERMISSIONS.put(Role.ADMIN, EnumSet.allOf(Permission.class));
        ROLE_PERMISSIONS.put(Role.SUPERVISOR, EnumSet.of(
                Permission.CUSTOMER_READ,
                Permission.CUSTOMER_MANAGE,
                Permission.LEAD_READ,
                Permission.LEAD_MANAGE,
                Permission.CAMPAIGN_MANAGE,
                Permission.CALL_MANAGE,
                Permission.QUEUE_MANAGE,
                Permission.SUPERVISOR_VIEW,
                Permission.REPORT_VIEW,
                Permission.DIALER_MANAGE,
                Permission.DISPOSITION_MANAGE
        ));
        ROLE_PERMISSIONS.put(Role.AGENT, EnumSet.of(
                Permission.CUSTOMER_READ,
                Permission.LEAD_READ,
                Permission.CALL_MANAGE,
                Permission.DISPOSITION_MANAGE
        ));
    }

    public boolean has(Authentication authentication, String permission) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        return userRepository.findByUsername(authentication.getName())
                .map(user -> effectivePermissions(user).contains(Permission.valueOf(permission)))
                .orElse(false);
    }

    public UserPermissionResponse getUserPermissions(Long userId) {
        var user = userRepository.findById(userId).orElseThrow();
        return response(user);
    }

    @Transactional
    public UserPermissionResponse replaceUserPermissions(Long userId, PermissionUpdateRequest request) {
        var user = userRepository.findById(userId).orElseThrow();
        userPermissionRepository.deleteByUser(user);
        request.permissions().forEach(permission -> {
            var userPermission = new UserPermission();
            userPermission.setUser(user);
            userPermission.setPermission(permission);
            userPermissionRepository.save(userPermission);
        });
        return response(user);
    }

    public Set<Permission> rolePermissions(Role role) {
        return ROLE_PERMISSIONS.getOrDefault(role, Set.of());
    }

    public Set<Permission> effectivePermissions(User user) {
        var permissions = EnumSet.copyOf(rolePermissions(user.getRole()));
        permissions.addAll(userPermissions(user));
        return permissions;
    }

    private Set<Permission> userPermissions(User user) {
        return userPermissionRepository.findByUser(user).stream()
                .map(UserPermission::getPermission)
                .collect(Collectors.toSet());
    }

    private UserPermissionResponse response(User user) {
        var rolePermissions = rolePermissions(user.getRole());
        var userPermissions = userPermissions(user);
        var effectivePermissions = effectivePermissions(user);
        return new UserPermissionResponse(user.getId(), user.getUsername(), user.getRole(),
                rolePermissions, userPermissions, effectivePermissions);
    }
}
