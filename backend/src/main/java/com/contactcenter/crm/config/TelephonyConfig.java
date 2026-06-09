package com.contactcenter.crm.config;

import com.contactcenter.crm.telephony.AsteriskAriProperties;
import com.contactcenter.crm.telephony.VobizProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties({AsteriskAriProperties.class, VobizProperties.class})
public class TelephonyConfig {
}
