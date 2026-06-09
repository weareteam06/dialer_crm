package com.contactcenter.crm.dto;

import com.contactcenter.crm.entity.AgentStateType;
import com.contactcenter.crm.entity.CallStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public final class TelephonyDtos {
    private TelephonyDtos() {}

    public record CallResponse(Long id, Long leadId, Long campaignId, Long agentId, String phoneNumber,
                               Instant startTime, Instant answerTime, Instant endTime, Long duration,
                               String recordingFile, CallStatus callStatus, String ariChannelId) {}

    public record AsteriskEventResponse(Long id, String eventType, String channelId, String bridgeId,
                                        Instant receivedAt, String payload) {}

    public record RecordingResponse(Long id, Long callId, String filePath, Long duration, Long size) {}

    public record AgentStateRequest(@NotNull AgentStateType state) {}
    public record AgentStateResponse(Long id, Long agentId, String username, AgentStateType state,
                                     Instant startedAt, Instant endedAt, Long duration) {}
    public record AgentReportResponse(Long agentId, String username, long talkTime, long pauseTime,
                                      long waitTime, long wrapTime) {}

    public record QueueRequest(@NotBlank String queueName, String queueType, Long campaignId, boolean active) {}
    public record QueueAgentRequest(@NotNull Long agentId) {}
    public record QueueResponse(Long id, String queueName, String queueType, Long campaignId, boolean active,
                                int agentCount) {}
    public record QueueSummaryResponse(Long queueId, String queueName, int agentCount, long activeCalls,
                                       long waitingCalls) {}

    public record SupervisorDashboardResponse(List<CallResponse> activeCalls, long waitingCalls,
                                              List<AgentStateResponse> agentStates,
                                              List<QueueSummaryResponse> queueSummary) {}
}
