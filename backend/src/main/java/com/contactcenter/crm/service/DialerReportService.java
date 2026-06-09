package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.DialerDtos.*;
import com.contactcenter.crm.entity.*;
import com.contactcenter.crm.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DialerReportService {
    private final CallRepository callRepository;
    private final DialerAttemptRepository attemptRepository;
    private final CallDispositionRepository dispositionRepository;
    private final UserRepository userRepository;
    private final AgentStateRepository agentStateRepository;
    private final CampaignRepository campaignRepository;

    public DialerMetricsResponse metrics(CampaignDialerConfig config) {
        var calls = callRepository.report(null, null).stream()
                .filter(call -> call.getCampaign() != null && call.getCampaign().getId().equals(config.getCampaign().getId()))
                .toList();
        var attempts = Math.max(1, calls.size());
        var connected = calls.stream().filter(call -> call.getAnswerTime() != null).count();
        var abandoned = calls.stream().filter(call -> call.getAnswerTime() != null && call.getAgent() == null).count();
        var avgTalk = calls.stream().filter(call -> call.getDuration() != null).mapToLong(Call::getDuration).average().orElse(0);
        return new DialerMetricsResponse(config.getCampaign().getId(), attempts, connected, abandoned,
                connected / (double) attempts, abandoned / (double) attempts, avgTalk, config.getDialRatio());
    }

    public List<AgentProductivityResponse> agentProductivity() {
        var window = todayWindow();
        return userRepository.findAll().stream().map(agent -> {
            var calls = callRepository.report(window[0], window[1]).stream()
                    .filter(call -> call.getAgent() != null && call.getAgent().getId().equals(agent.getId()))
                    .toList();
            var sales = calls.stream().filter(call -> dispositionRepository.countByCode(DispositionCode.SALE) > 0).count();
            var talk = agentStateRepository.sumDuration(agent, AgentStateType.TALKING, window[0], window[1]);
            var wait = agentStateRepository.sumDuration(agent, AgentStateType.READY, window[0], window[1]);
            return new AgentProductivityResponse(agent.getId(), agent.getUsername(), calls.size(), sales, talk, wait,
                    calls.isEmpty() ? 0 : sales / (double) calls.size());
        }).toList();
    }

    public List<CampaignPerformanceResponse> campaignPerformance() {
        var window = todayWindow();
        return campaignRepository.findAll().stream().map(campaign -> {
            var calls = callRepository.report(window[0], window[1]).stream()
                    .filter(call -> call.getCampaign() != null && call.getCampaign().getId().equals(campaign.getId()))
                    .toList();
            var attempts = Math.max(1, calls.size());
            var connected = calls.stream().filter(call -> call.getAnswerTime() != null).count();
            var sales = dispositionRepository.countByCampaignAndCode(campaign, DispositionCode.SALE, window[0], window[1]);
            var abandoned = calls.stream().filter(call -> call.getAnswerTime() != null && call.getAgent() == null).count();
            var avgHandling = calls.stream().filter(call -> call.getDuration() != null).mapToLong(Call::getDuration).average().orElse(0);
            return new CampaignPerformanceResponse(campaign.getId(), campaign.getCampaignName(), attempts, connected, sales,
                    connected / (double) attempts, sales / (double) attempts, abandoned / (double) attempts, avgHandling);
        }).toList();
    }

    private Instant[] todayWindow() {
        var zone = ZoneId.systemDefault();
        return new Instant[] {
                LocalDate.now(zone).atStartOfDay(zone).toInstant(),
                LocalDate.now(zone).plusDays(1).atStartOfDay(zone).toInstant()
        };
    }
}
