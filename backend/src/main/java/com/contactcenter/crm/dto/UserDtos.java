package com.contactcenter.crm.dto;

import com.contactcenter.crm.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public final class UserDtos {
    private UserDtos() {}

    public record UserRequest(@NotBlank String username, @Email @NotBlank String email, @NotBlank String password, @NotNull Role role, boolean active) {}
    public record UserUpdateRequest(@Email @NotBlank String email, @NotNull Role role, boolean active) {}
    public record ResetPasswordRequest(@NotBlank String password) {}
    public record UserResponse(Long id, String username, String email, Role role, boolean active) {}
}
