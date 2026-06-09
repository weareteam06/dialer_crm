package com.contactcenter.crm.dto;

import com.contactcenter.crm.entity.Permission;
import com.contactcenter.crm.entity.Role;
import jakarta.validation.constraints.NotNull;

import java.util.Set;

public final class RbacDtos {
    private RbacDtos() {}

    public record PermissionUpdateRequest(@NotNull Set<Permission> permissions) {}
    public record UserPermissionResponse(Long userId, String username, Role role,
                                         Set<Permission> rolePermissions,
                                         Set<Permission> userPermissions,
                                         Set<Permission> effectivePermissions) {}
}
