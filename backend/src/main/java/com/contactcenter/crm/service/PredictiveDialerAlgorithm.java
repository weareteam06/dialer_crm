package com.contactcenter.crm.service;

import com.contactcenter.crm.entity.CampaignDialerConfig;
import org.springframework.stereotype.Component;

@Component
public class PredictiveDialerAlgorithm {
    public int dialCount(int availableAgents, double answerRate, double abandonRate, double averageTalkTime, CampaignDialerConfig config) {
        if (availableAgents <= 0) {
            return 0;
        }
        var adjustedSafety = abandonRate > config.getMaxAbandonRate()
                ? Math.max(0.25, config.getSafetyFactor() * 0.6)
                : config.getSafetyFactor();
        var talkTimePressure = averageTalkTime > 0 ? Math.min(1.25, Math.max(0.65, 180.0 / averageTalkTime)) : 1.0;
        var ratio = Math.max(1.0, answerRate * adjustedSafety * talkTimePressure);
        config.setDialRatio(ratio);
        return Math.max(1, (int) Math.floor(availableAgents * ratio));
    }
}
