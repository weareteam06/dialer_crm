package com.contactcenter.crm.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.Instant;

public final class CustomerDtos {
    private CustomerDtos() {}

    public record CustomerRequest(
            @NotBlank String firstName,
            @NotBlank String lastName,
            @NotBlank String mobile,
            String alternateMobile,
            String email,
            String city,
            String state,
            String source,
            String remarks) {}

    public record CustomerResponse(Long id, String firstName, String lastName, String mobile, String alternateMobile,
                                   String email, String city, String state, String source, String remarks,
                                   Instant createdAt, Instant updatedAt) {}
}
