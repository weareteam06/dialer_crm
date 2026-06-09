package com.contactcenter.crm.controller;

import com.contactcenter.crm.dto.RbacDtos.*;
import com.contactcenter.crm.service.RbacService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rbac")
@RequiredArgsConstructor
@PreAuthorize("@rbac.has(authentication,'USER_MANAGE')")
public class RbacController {
    private final RbacService rbacService;

    @GetMapping("/users/{userId}/permissions")
    public UserPermissionResponse permissions(@PathVariable Long userId) {
        return rbacService.getUserPermissions(userId);
    }

    @PutMapping("/users/{userId}/permissions")
    public UserPermissionResponse updatePermissions(@PathVariable Long userId,
                                                    @Valid @RequestBody PermissionUpdateRequest request) {
        return rbacService.replaceUserPermissions(userId, request);
    }
}
