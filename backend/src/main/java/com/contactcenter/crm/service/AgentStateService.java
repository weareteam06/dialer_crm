package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.TelephonyDtos.*;
import com.contactcenter.crm.entity.AgentState;
import com.contactcenter.crm.entity.AgentStateType;
import com.contactcenter.crm.entity.User;
import com.contactcenter.crm.repository.AgentStateRepository;
import com.contactcenter.crm.repository.UserRepository;
import com.contactcenter.crm.telephony.RealtimeWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AgentStateService {
    private final AgentStateRepository repository;
    private final UserRepository userRepository;
    private final TelephonyMapper mapper;
    private final RealtimeWebSocketHandler realtime;
    private final DialerRealtimeCacheService dialerRealtimeCacheService;

    public List<AgentStateResponse> recent() {
        return repository.findTop100ByOrderByStartedAtDesc().stream().map(mapper::agentState).toList();
    }

    @Transactional
    public AgentStateResponse setState(Long agentId, AgentStateType state) {
        var agent = userRepository.findById(agentId).orElseThrow();
        repository.findFirstByAgentAndEndedAtIsNullOrderByStartedAtDesc(agent).ifPresent(this::close);
        var next = new AgentState();
        next.setAgent(agent);
        next.setState(state);
        next.setStartedAt(Instant.now());
        var saved = repository.save(next);
        var response = mapper.agentState(saved);
        dialerRealtimeCacheService.setAgentState(agentId, state);
        realtime.broadcast("AGENT_STATUS", response);
        return response;
    }

    public List<AgentReportResponse> report() {
        var zone = ZoneId.systemDefault();
        var start = LocalDate.now(zone).atStartOfDay(zone).toInstant();
        var end = LocalDate.now(zone).plusDays(1).atStartOfDay(zone).toInstant();
        return userRepository.findAll().stream().map(agent -> new AgentReportResponse(
                agent.getId(),
                agent.getUsername(),
                repository.sumDuration(agent, AgentStateType.TALKING, start, end),
                repository.sumDuration(agent, AgentStateType.PAUSED, start, end),
                repository.sumDuration(agent, AgentStateType.READY, start, end),
                repository.sumDuration(agent, AgentStateType.WRAPUP, start, end)
        )).toList();
    }

    private void close(AgentState state) {
        state.setEndedAt(Instant.now());
        state.setDuration(Duration.between(state.getStartedAt(), state.getEndedAt()).toSeconds());
    }
}
