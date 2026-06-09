package com.contactcenter.crm.telephony;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.vobiz")
public record VobizProperties(boolean enabled, String baseUrl, String apiKey) {
}
