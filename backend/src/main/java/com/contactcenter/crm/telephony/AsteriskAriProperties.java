package com.contactcenter.crm.telephony;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.asterisk")
public record AsteriskAriProperties(
        Ari ari,
        String recordingsPath,
        String outboundEndpointPrefix
) {
    public record Ari(boolean enabled, String baseUrl, String websocketUrl, String username, String password, String app) {}
}
