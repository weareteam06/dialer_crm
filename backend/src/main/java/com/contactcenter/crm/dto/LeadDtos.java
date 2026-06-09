package com.contactcenter.crm.dto;

import com.contactcenter.crm.entity.LeadPriority;
import com.contactcenter.crm.entity.LeadStatus;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public final class LeadDtos {
    private LeadDtos() {}

    public record LeadRequest(@NotNull Long customerId, @NotNull Long campaignId, @NotNull LeadStatus status,
                              @NotNull LeadPriority priority, Long assignedAgentId, Instant followupDate,
                              String notes) {}
    public record LeadResponse(Long leadId, Long customerId, Long campaignId, LeadStatus status, LeadPriority priority,
                               Long assignedAgentId, Instant followupDate, String notes) {}
}
