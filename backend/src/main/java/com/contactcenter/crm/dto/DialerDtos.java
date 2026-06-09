package com.contactcenter.crm.dto;

import com.contactcenter.crm.entity.*;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public final class DialerDtos {
    private DialerDtos() {}

    public record DialerConfigRequest(@NotNull Long campaignId, @NotNull DialerMode mode,
                                      @NotNull DistributionStrategy distributionStrategy,
                                      int maxAttempts, int retryDelayMinutes, double safetyFactor,
                                      double maxAbandonRate, String startCron, String stopCron) {}

    public record DialerConfigResponse(Long id, Long campaignId, DialerMode mode,
                                       DistributionStrategy distributionStrategy,
                                       CampaignDialerState state, int maxAttempts,
                                       int retryDelayMinutes, double safetyFactor,
                                       double maxAbandonRate, double dialRatio,
                                       String startCron, String stopCron) {}

    public record DialerActionResponse(Long campaignId, CampaignDialerState state, String message) {}
    public record DialerTickResponse(Long campaignId, DialerMode mode, int availableAgents,
                                     int reservedAgents, int selectedLeads, int dialCount,
                                     double dialRatio) {}

    public record DispositionRequest(@NotNull Long callId, @NotNull Long leadId,
                                     Long agentId, @NotNull DispositionCode code,
                                     String notes, Instant callbackAt) {}
    public record DispositionResponse(Long id, Long callId, Long leadId, Long agentId,
                                      DispositionCode code, String notes, Instant callbackAt) {}

    public record SkillRequest(@NotNull Long agentId, String skill) {}
    public record LeadSkillRequest(@NotNull Long leadId, String skill) {}

    public record DialerMetricsResponse(Long campaignId, long totalAttempts, long connectedCalls,
                                        long abandonedCalls, double answerRate,
                                        double abandonRate, double averageTalkTime,
                                        double dialRatio) {}

    public record AgentProductivityResponse(Long agentId, String username, long calls,
                                            long sales, long talkTime, long waitTime,
                                            double conversionRatio) {}

    public record CampaignPerformanceResponse(Long campaignId, String campaignName,
                                              long attempts, long connected, long sales,
                                              double connectionRatio, double conversionRatio,
                                              double abandonRate, double averageHandlingTime) {}

    public record DialerDashboardResponse(List<DialerConfigResponse> campaigns,
                                          List<DialerMetricsResponse> metrics) {}
}
