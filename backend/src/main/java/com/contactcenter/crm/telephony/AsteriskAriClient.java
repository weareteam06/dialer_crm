package com.contactcenter.crm.telephony;

import com.contactcenter.crm.service.TelephonyEventService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.WebSocket;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.concurrent.CompletionStage;

@Component
@RequiredArgsConstructor
public class AsteriskAriClient implements ApplicationRunner, WebSocket.Listener {
    private final AsteriskAriProperties properties;
    private final TelephonyEventService eventService;
    private final ObjectMapper objectMapper;
    private final StringBuilder buffer = new StringBuilder();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Override
    public void run(ApplicationArguments args) {
        if (!properties.ari().enabled()) {
            return;
        }
        var uri = UriComponentsBuilder.fromUriString(properties.ari().websocketUrl())
                .queryParam("app", properties.ari().app())
                .build().toUri();
        HttpClient.newHttpClient().newWebSocketBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .header("Authorization", "Basic " + basicAuth())
                .buildAsync(uri, this);
    }

    @Override
    public CompletionStage<?> onText(WebSocket webSocket, CharSequence data, boolean last) {
        buffer.append(data);
        if (last) {
            eventService.ingest(buffer.toString());
            buffer.setLength(0);
        }
        webSocket.request(1);
        return null;
    }

    private String basicAuth() {
        var value = properties.ari().username() + ":" + properties.ari().password();
        return Base64.getEncoder().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    public String originate(String endpoint, String phoneNumber) {
        if (!properties.ari().enabled()) {
            return "SIM-" + java.util.UUID.randomUUID();
        }
        try {
            var uri = UriComponentsBuilder.fromUriString(properties.ari().baseUrl())
                .path("/channels")
                .queryParam("endpoint", endpoint)
                .queryParam("extension", phoneNumber)
                .queryParam("context", "from-internal")
                .queryParam("app", properties.ari().app())
                .build().toUri();
            var request = HttpRequest.newBuilder(uri)
                    .header("Authorization", "Basic " + basicAuth())
                    .POST(HttpRequest.BodyPublishers.noBody())
                    .build();
            var response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                return objectMapper.readTree(response.body()).path("id").asText("ARI-" + java.util.UUID.randomUUID());
            }
            return "ARI-FAILED-" + java.util.UUID.randomUUID();
        } catch (Exception ex) {
            return "ARI-ERROR-" + java.util.UUID.randomUUID();
        }
    }
}
