package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.TelephonyDtos.*;
import com.contactcenter.crm.entity.*;
import org.springframework.stereotype.Component;

@Component
public class TelephonyMapper {
    public CallResponse call(Call call) {
        return new CallResponse(
                call.getId(),
                call.getLead() == null ? null : call.getLead().getLeadId(),
                call.getCampaign() == null ? null : call.getCampaign().getId(),
                call.getAgent() == null ? null : call.getAgent().getId(),
                call.getPhoneNumber(),
                call.getStartTime(),
                call.getAnswerTime(),
                call.getEndTime(),
                call.getDuration(),
                call.getRecordingFile(),
                call.getCallStatus(),
                call.getAriChannelId()
        );
    }

    public AsteriskEventResponse event(AsteriskEvent event) {
        return new AsteriskEventResponse(event.getId(), event.getEventType(), event.getChannelId(),
                event.getBridgeId(), event.getReceivedAt(), event.getPayload());
    }

    public RecordingResponse recording(CallRecording recording) {
        return new RecordingResponse(recording.getId(),
                recording.getCall() == null ? null : recording.getCall().getId(),
                recording.getFilePath(), recording.getDuration(), recording.getSize());
    }

    public AgentStateResponse agentState(AgentState state) {
        return new AgentStateResponse(state.getId(), state.getAgent().getId(), state.getAgent().getUsername(),
                state.getState(), state.getStartedAt(), state.getEndedAt(), state.getDuration());
    }

    public QueueResponse queue(CallQueue queue, int agentCount) {
        return new QueueResponse(queue.getId(), queue.getQueueName(), queue.getQueueType(),
                queue.getCampaign() == null ? null : queue.getCampaign().getId(), queue.isActive(), agentCount);
    }
}
