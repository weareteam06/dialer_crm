package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.DialerDtos.*;
import com.contactcenter.crm.entity.*;
import com.contactcenter.crm.repository.*;
import com.contactcenter.crm.telephony.RealtimeWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class DispositionService {
    private final CallDispositionRepository repository;
    private final CallRepository callRepository;
    private final LeadRepository leadRepository;
    private final UserRepository userRepository;
    private final DialerAttemptRepository attemptRepository;
    private final CampaignDialerConfigRepository configRepository;
    private final DialerRealtimeCacheService redisCache;
    private final RealtimeWebSocketHandler realtime;

    @Transactional
    public DispositionResponse create(DispositionRequest request) {
        var call = callRepository.findById(request.callId()).orElseThrow();
        var lead = leadRepository.findById(request.leadId()).orElseThrow();
        var disposition = new CallDisposition();
        disposition.setCall(call);
        disposition.setLead(lead);
        disposition.setAgent(request.agentId() == null ? call.getAgent() : userRepository.findById(request.agentId()).orElseThrow());
        disposition.setCode(request.code());
        disposition.setNotes(request.notes());
        disposition.setCallbackAt(request.callbackAt());
        updateLead(lead, request.code());
        scheduleRetryIfNeeded(lead, call.getCampaign(), request);
        redisCache.incrementCounter(call.getCampaign().getId(), "disposition:" + request.code().name());
        var saved = repository.save(disposition);
        var response = toResponse(saved);
        realtime.broadcast("DISPOSITION", response);
        return response;
    }

    private void updateLead(Lead lead, DispositionCode code) {
        if (code == DispositionCode.SALE) lead.setStatus(LeadStatus.CLOSED);
        if (code == DispositionCode.CALLBACK) lead.setStatus(LeadStatus.CALLBACK);
        if (code == DispositionCode.DNC) lead.setStatus(LeadStatus.DNC);
        if (code == DispositionCode.NO_ANSWER || code == DispositionCode.BUSY || code == DispositionCode.VOICEMAIL) {
            lead.setStatus(LeadStatus.NEW);
        }
    }

    private void scheduleRetryIfNeeded(Lead lead, Campaign campaign, DispositionRequest request) {
        if (campaign == null) return;
        var config = configRepository.findByCampaign(campaign).orElse(null);
        if (config == null) return;
        if (request.code() == DispositionCode.SALE || request.code() == DispositionCode.DNC) return;
        var attemptCount = attemptRepository.countByLeadAndCampaign(lead, campaign);
        if (attemptCount >= config.getMaxAttempts()) return;
        var next = new DialerAttempt();
        next.setLead(lead);
        next.setCampaign(campaign);
        next.setAttemptNumber((int) attemptCount + 1);
        next.setScheduledAt(request.callbackAt() == null
                ? Instant.now().plusSeconds(config.getRetryDelayMinutes() * 60L)
                : request.callbackAt());
        attemptRepository.save(next);
    }

    private DispositionResponse toResponse(CallDisposition disposition) {
        return new DispositionResponse(disposition.getId(), disposition.getCall().getId(), disposition.getLead().getLeadId(),
                disposition.getAgent() == null ? null : disposition.getAgent().getId(), disposition.getCode(),
                disposition.getNotes(), disposition.getCallbackAt());
    }
}
