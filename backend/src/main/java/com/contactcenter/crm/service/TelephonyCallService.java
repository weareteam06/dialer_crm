package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.CallDtos.ManualCallRequest;
import com.contactcenter.crm.dto.CallDtos.ManualCallResponse;
import com.contactcenter.crm.dto.TelephonyDtos.CallResponse;
import com.contactcenter.crm.entity.*;
import com.contactcenter.crm.repository.CallRepository;
import com.contactcenter.crm.repository.UserRepository;
import com.contactcenter.crm.telephony.AsteriskAriClient;
import com.contactcenter.crm.telephony.AsteriskAriProperties;
import com.contactcenter.crm.telephony.RealtimeWebSocketHandler;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TelephonyCallService {
    private final CallRepository repository;
    private final UserRepository userRepository;
    private final TelephonyMapper mapper;
    private final RealtimeWebSocketHandler realtime;
    private final VobizIntegrationService vobizIntegrationService;
    private final ObjectProvider<AsteriskAriClient> asteriskAriClient;
    private final AsteriskAriProperties asteriskProperties;

    public List<CallResponse> recent() {
        return repository.findTop100ByOrderByStartTimeDesc().stream().map(mapper::call).toList();
    }

    public List<CallResponse> activeCalls() {
        return repository.findActive(List.of(CallStatus.INITIATED, CallStatus.RINGING, CallStatus.ANSWERED))
                .stream().map(mapper::call).toList();
    }

    @Transactional
    public ManualCallResponse createManualCall(ManualCallRequest request) {
        var call = new Call();
        call.setPhoneNumber(request.phoneNumber());
        call.setStartTime(Instant.now());
        call.setCallStatus(CallStatus.INITIATED);
        var username = SecurityContextHolder.getContext().getAuthentication().getName();
        userRepository.findByUsername(username).ifPresent(call::setAgent);

        var endpoint = asteriskProperties.outboundEndpointPrefix() + "/" + request.phoneNumber() + "@vobiz-endpoint";
        var channelId = asteriskAriClient.getObject().originate(endpoint, request.phoneNumber());
        call.setAriChannelId(channelId);
        if (channelId.startsWith("ARI-FAILED-") || channelId.startsWith("ARI-ERROR-")) {
            call.setCallStatus(CallStatus.FAILED);
        }

        var saved = repository.save(call);
        realtime.broadcast("CALL_STATUS", mapper.call(saved));
        vobizIntegrationService.publishCallUpdate(saved);
        return new ManualCallResponse(channelId, saved.getCallStatus().name());
    }

    @Transactional
    public Call createOutboundDial(Lead lead, Campaign campaign, User agent) {
        var phoneNumber = lead.getCustomer().getMobile();
        var call = new Call();
        call.setLead(lead);
        call.setCampaign(campaign);
        call.setAgent(agent);
        call.setPhoneNumber(phoneNumber);
        call.setStartTime(Instant.now());
        call.setCallStatus(CallStatus.INITIATED);
        var endpoint = asteriskProperties.outboundEndpointPrefix() + "/" + phoneNumber;
        call.setAriChannelId(asteriskAriClient.getObject().originate(endpoint, phoneNumber));
        var saved = repository.save(call);
        realtime.broadcast("CALL_STATUS", mapper.call(saved));
        vobizIntegrationService.publishCallUpdate(saved);
        return saved;
    }

    @Transactional
    public void applyAriEvent(String eventType, String channelId, JsonNode payload) {
        if (channelId == null) {
            return;
        }
        repository.findAll().stream()
                .filter(call -> channelId.equals(call.getAriChannelId()))
                .findFirst()
                .ifPresent(call -> {
                    if ("ChannelStateChange".equals(eventType)) {
                        var state = payload.path("channel").path("state").asText("");
                        if ("Ring".equalsIgnoreCase(state) || "Ringing".equalsIgnoreCase(state)) {
                            call.setCallStatus(CallStatus.RINGING);
                        }
                        if ("Up".equalsIgnoreCase(state)) {
                            call.setCallStatus(CallStatus.ANSWERED);
                            if (call.getAnswerTime() == null) call.setAnswerTime(Instant.now());
                        }
                    }
                    if ("Hangup".equals(eventType) || "StasisEnd".equals(eventType)) {
                        close(call, CallStatus.HANGUP);
                    }
                    realtime.broadcast("CALL_STATUS", mapper.call(call));
                    vobizIntegrationService.publishCallUpdate(call);
                });
    }

    @Transactional
    public CallResponse updateStatus(Long id, CallStatus status) {
        var call = repository.findById(id).orElseThrow();
        if (status == CallStatus.ANSWERED && call.getAnswerTime() == null) {
            call.setAnswerTime(Instant.now());
        }
        if (List.of(CallStatus.HANGUP, CallStatus.BUSY, CallStatus.FAILED, CallStatus.NO_ANSWER).contains(status)) {
            close(call, status);
        } else {
            call.setCallStatus(status);
        }
        realtime.broadcast("CALL_STATUS", mapper.call(call));
        vobizIntegrationService.publishCallUpdate(call);
        return mapper.call(call);
    }

    private void close(Call call, CallStatus status) {
        call.setCallStatus(status);
        call.setEndTime(Instant.now());
        var from = call.getAnswerTime() == null ? call.getStartTime() : call.getAnswerTime();
        if (from != null) {
            call.setDuration(Duration.between(from, call.getEndTime()).toSeconds());
        }
    }
}
