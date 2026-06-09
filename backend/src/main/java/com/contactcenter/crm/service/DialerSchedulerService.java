package com.contactcenter.crm.service;

import com.contactcenter.crm.entity.CampaignDialerState;
import com.contactcenter.crm.repository.CampaignDialerConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.scheduling.support.CronExpression;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class DialerSchedulerService {
    private final CampaignDialerConfigRepository configRepository;
    private final DialerEngineService engineService;

    @Scheduled(fixedDelayString = "${app.dialer.tick-ms:5000}")
    public void runDialerTicks() {
        configRepository.findByState(CampaignDialerState.RUNNING)
                .forEach(config -> engineService.runCampaignAsync(config.getCampaign().getId()));
    }

    @Scheduled(fixedDelayString = "${app.dialer.cron-check-ms:60000}")
    public void applyCampaignCron() {
        var now = LocalDateTime.now().withSecond(0).withNano(0);
        configRepository.findAll().forEach(config -> {
            if (due(config.getStartCron(), now) && config.getState() != CampaignDialerState.RUNNING) {
                engineService.start(config.getCampaign().getId());
            }
            if (due(config.getStopCron(), now) && config.getState() == CampaignDialerState.RUNNING) {
                engineService.stop(config.getCampaign().getId());
            }
        });
    }

    private boolean due(String cron, LocalDateTime now) {
        if (cron == null || cron.isBlank()) {
            return false;
        }
        try {
            var previousMinute = now.minusMinutes(1);
            var next = CronExpression.parse(cron).next(previousMinute);
            return next != null && !next.isAfter(now);
        } catch (Exception ex) {
            return false;
        }
    }
}
