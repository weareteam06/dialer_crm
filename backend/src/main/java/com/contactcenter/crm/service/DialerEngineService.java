package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.DialerDtos.*;
import com.contactcenter.crm.entity.*;
import com.contactcenter.crm.exception.NotFoundException;
import com.contactcenter.crm.repository.*;
import com.contactcenter.crm.telephony.RealtimeWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DialerEngineService {
    private final CampaignDialerConfigRepository configRepository;
    private final CampaignRepository campaignRepository;
    private final UserRepository userRepository;
    private final DialerAttemptRepository attemptRepository;
    private final AgentReservationRepository reservationRepository;
    private final TelephonyCallService callService;
    private final LeadDistributionService leadDistributionService;
    private final PredictiveDialerAlgorithm predictiveAlgorithm;
    private final DialerReportService reportService;
    private final DialerRealtimeCacheService redisCache;
    private final RealtimeWebSocketHandler realtime;

    public List<DialerConfigResponse> configs() {
        return configRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public DialerConfigResponse saveConfig(DialerConfigRequest request) {
        var campaign = campaignRepository.findById(request.campaignId()).orElseThrow(() -> new NotFoundException("Campaign not found"));
        var config = configRepository.findByCampaign(campaign).orElseGet(CampaignDialerConfig::new);
        config.setCampaign(campaign);
        config.setMode(request.mode());
        config.setDistributionStrategy(request.distributionStrategy());
        config.setMaxAttempts(request.maxAttempts() <= 0 ? 3 : request.maxAttempts());
        config.setRetryDelayMinutes(request.retryDelayMinutes() <= 0 ? 60 : request.retryDelayMinutes());
        config.setSafetyFactor(request.safetyFactor() <= 0 ? 0.85 : request.safetyFactor());
        config.setMaxAbandonRate(request.maxAbandonRate() <= 0 ? 0.03 : request.maxAbandonRate());
        config.setStartCron(request.startCron());
        config.setStopCron(request.stopCron());
        return toResponse(configRepository.save(config));
    }

    @Transactional
    public DialerActionResponse start(Long campaignId) {
        return state(campaignId, CampaignDialerState.RUNNING, "Campaign dialer started");
    }

    @Transactional
    public DialerActionResponse pause(Long campaignId) {
        return state(campaignId, CampaignDialerState.PAUSED, "Campaign dialer paused");
    }

    @Transactional
    public DialerActionResponse resume(Long campaignId) {
        return state(campaignId, CampaignDialerState.RUNNING, "Campaign dialer resumed");
    }

    @Transactional
    public DialerActionResponse stop(Long campaignId) {
        return state(campaignId, CampaignDialerState.STOPPED, "Campaign dialer stopped");
    }

    @Async("dialerTaskExecutor")
    @Transactional
    public void runCampaignAsync(Long campaignId) {
        tick(campaignId);
    }

    @Transactional
    public DialerTickResponse tick(Long campaignId) {
        var config = configRepository.findByCampaignId(campaignId).orElseThrow(() -> new NotFoundException("Dialer config not found"));
        if (config.getState() != CampaignDialerState.RUNNING) {
            return new DialerTickResponse(campaignId, config.getMode(), 0, 0, 0, 0, config.getDialRatio());
        }

        expireReservations();
        var availableAgents = availableAgents();
        var metrics = reportService.metrics(config);
        var dialCount = config.getMode() == DialerMode.PREDICTIVE
                ? predictiveAlgorithm.dialCount(availableAgents.size(), metrics.answerRate(), metrics.abandonRate(), metrics.averageTalkTime(), config)
                : availableAgents.size();
        dialCount = Math.min(dialCount, availableAgents.size());

        var leads = leadDistributionService.selectLeads(config, availableAgents, dialCount);
        var reserved = 0;
        for (int i = 0; i < leads.size(); i++) {
            var agent = availableAgents.get(i % availableAgents.size());
            if (reserve(agent, config.getCampaign(), leads.get(i))) {
                dial(agent, config, leads.get(i));
                reserved++;
            }
        }

        configRepository.save(config);
        var response = new DialerTickResponse(campaignId, config.getMode(), availableAgents.size(), reserved, leads.size(), dialCount, config.getDialRatio());
        realtime.broadcast("DIALER_TICK", response);
        return response;
    }

    private void dial(User agent, CampaignDialerConfig config, Lead lead) {
        var call = callService.createOutboundDial(lead, config.getCampaign(), agent);
        var attempt = new DialerAttempt();
        attempt.setLead(lead);
        attempt.setCampaign(config.getCampaign());
        attempt.setAgent(agent);
        attempt.setCall(call);
        attempt.setAttemptNumber((int) attemptRepository.countByLeadAndCampaign(lead, config.getCampaign()) + 1);
        attempt.setScheduledAt(Instant.now());
        attempt.setAttemptedAt(Instant.now());
        attemptRepository.save(attempt);
        redisCache.incrementCounter(config.getCampaign().getId(), "dialed");
    }

    private boolean reserve(User agent, Campaign campaign, Lead lead) {
        var now = Instant.now();
        if (reservationRepository.findFirstByAgentAndStatusAndExpiresAtAfter(agent, AgentReservationStatus.RESERVED, now).isPresent()) {
            return false;
        }
        var reservation = new AgentReservation();
        reservation.setAgent(agent);
        reservation.setCampaign(campaign);
        reservation.setLead(lead);
        reservation.setStatus(AgentReservationStatus.RESERVED);
        reservation.setReservedAt(now);
        reservation.setExpiresAt(now.plusSeconds(45));
        reservationRepository.save(reservation);
        redisCache.incrementCounter(campaign.getId(), "reserved");
        return true;
    }

    private List<User> availableAgents() {
        var ids = redisCache.availableAgentIds();
        return ids == null ? List.<User>of() : ids.stream()
                .map(id -> userRepository.findById(Long.valueOf(id)))
                .flatMap(java.util.Optional::stream)
                .sorted(Comparator.comparing(User::getId))
                .toList();
    }

    private void expireReservations() {
        reservationRepository.findByStatusAndExpiresAtBefore(AgentReservationStatus.RESERVED, Instant.now())
                .forEach(reservation -> reservation.setStatus(AgentReservationStatus.EXPIRED));
    }

    private DialerActionResponse state(Long campaignId, CampaignDialerState state, String message) {
        var config = configRepository.findByCampaignId(campaignId).orElseThrow(() -> new NotFoundException("Dialer config not found"));
        config.setState(state);
        if (state == CampaignDialerState.RUNNING) config.setLastStartedAt(Instant.now());
        if (state == CampaignDialerState.STOPPED) config.setLastStoppedAt(Instant.now());
        var response = new DialerActionResponse(campaignId, state, message);
        realtime.broadcast("DIALER_STATE", response);
        return response;
    }

    public DialerConfigResponse toResponse(CampaignDialerConfig config) {
        return new DialerConfigResponse(config.getId(), config.getCampaign().getId(), config.getMode(),
                config.getDistributionStrategy(), config.getState(), config.getMaxAttempts(),
                config.getRetryDelayMinutes(), config.getSafetyFactor(), config.getMaxAbandonRate(),
                config.getDialRatio(), config.getStartCron(), config.getStopCron());
    }
}
