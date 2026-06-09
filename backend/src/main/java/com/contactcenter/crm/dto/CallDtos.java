package com.contactcenter.crm.dto;

import jakarta.validation.constraints.NotBlank;

public final class CallDtos {
    private CallDtos() {}

    public record ManualCallRequest(@NotBlank String phoneNumber) {}
    public record ManualCallResponse(String callId, String status) {}
}
