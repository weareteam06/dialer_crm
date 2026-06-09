package com.contactcenter.crm.dto;

import com.contactcenter.crm.entity.Role;
import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}
    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record AuthResponse(String accessToken, String refreshToken, UserSummary user) {}
    public record UserSummary(Long id, String username, String email, Role role) {}
}
