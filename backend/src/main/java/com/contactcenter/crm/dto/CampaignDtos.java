package com.contactcenter.crm.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public final class CampaignDtos {
    private CampaignDtos() {}

    public record CampaignRequest(@NotBlank String campaignName, @NotBlank String campaignType, boolean active,
                                  LocalDate startDate, LocalDate endDate) {}
    public record CampaignResponse(Long id, String campaignName, String campaignType, boolean active,
                                   LocalDate startDate, LocalDate endDate) {}
}
