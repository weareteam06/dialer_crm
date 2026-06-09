package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.TelephonyDtos.AsteriskEventResponse;
import com.contactcenter.crm.entity.AsteriskEvent;
import com.contactcenter.crm.repository.AsteriskEventRepository;
import com.contactcenter.crm.telephony.RealtimeWebSocketHandler;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class TelephonyEventService {
    private static final Set<String> SUPPORTED_EVENTS = Set.of(
            "ChannelCreated", "ChannelStateChange", "Dial", "BridgeCreated", "BridgeDestroyed",
            "Hangup", "StasisStart", "StasisEnd"
    );

    private final AsteriskEventRepository repository;
    private final TelephonyMapper mapper;
    private final RealtimeWebSocketHandler realtime;
    private final ObjectMapper objectMapper;
    private final TelephonyCallService callService;

    public List<AsteriskEventResponse> recent() {
        return repository.findTop200ByOrderByReceivedAtDesc().stream().map(mapper::event).toList();
    }

    @Transactional
    public void ingest(String payload) {
        try {
            var json = objectMapper.readTree(payload);
            var type = text(json, "type");
            if (!SUPPORTED_EVENTS.contains(type)) {
                return;
            }
            var event = new AsteriskEvent();
            event.setEventType(type);
            event.setChannelId(channelId(json));
            event.setBridgeId(bridgeId(json));
            event.setReceivedAt(Instant.now());
            event.setPayload(payload);
            var saved = repository.save(event);
            callService.applyAriEvent(type, event.getChannelId(), json);
            realtime.broadcast("ASTERISK_EVENT", mapper.event(saved));
        } catch (Exception ex) {
            throw new IllegalArgumentException("Invalid ARI event payload", ex);
        }
    }

    private String channelId(JsonNode json) {
        if (json.has("channel")) return text(json.get("channel"), "id");
        if (json.has("peer")) return text(json.get("peer"), "id");
        return null;
    }

    private String bridgeId(JsonNode json) {
        return json.has("bridge") ? text(json.get("bridge"), "id") : null;
    }

    private String text(JsonNode json, String field) {
        return json.has(field) && !json.get(field).isNull() ? json.get(field).asText() : null;
    }
}
