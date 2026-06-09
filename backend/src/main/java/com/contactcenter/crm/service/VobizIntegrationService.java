package com.contactcenter.crm.service;

import com.contactcenter.crm.entity.Call;
import com.contactcenter.crm.telephony.VobizProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VobizIntegrationService {
    private final VobizProperties properties;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Async
    public void publishCallUpdate(Call call) {
        if (!properties.enabled()) {
            return;
        }
        try {
            var uri = URI.create(UriComponentsBuilder.fromUriString(properties.baseUrl())
                    .path("/api/vobiz/calls")
                    .toUriString());
            var body = objectMapper.writeValueAsString(Map.of(
                    "callId", call.getId(),
                    "phoneNumber", call.getPhoneNumber(),
                    "status", call.getCallStatus().name(),
                    "startTime", String.valueOf(call.getStartTime()),
                    "answerTime", String.valueOf(call.getAnswerTime()),
                    "endTime", String.valueOf(call.getEndTime()),
                    "duration", call.getDuration() == null ? 0 : call.getDuration()
            ));
            var request = HttpRequest.newBuilder(uri)
                    .header("Content-Type", "application/json")
                    .header("X-API-Key", properties.apiKey() == null ? "" : properties.apiKey())
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            httpClient.sendAsync(request, HttpResponse.BodyHandlers.discarding());
        } catch (Exception ignored) {
            // External telephony integrations must not block call state persistence.
        }
    }
}
