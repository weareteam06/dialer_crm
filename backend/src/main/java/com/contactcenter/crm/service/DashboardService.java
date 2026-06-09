package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.DashboardDtos.AgentDashboardResponse;
import com.contactcenter.crm.repository.CallLogRepository;
import com.contactcenter.crm.repository.LeadRepository;
import com.contactcenter.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final LeadRepository leadRepository;
    private final CallLogRepository callLogRepository;
    private final UserRepository userRepository;

    public AgentDashboardResponse agentDashboard() {
        var username = SecurityContextHolder.getContext().getAuthentication().getName();
        var agent = userRepository.findByUsername(username).orElseThrow();
        var zone = ZoneId.systemDefault();
        var start = LocalDate.now(zone).atStartOfDay(zone).toInstant();
        var end = LocalDate.now(zone).plusDays(1).atStartOfDay(zone).toInstant();
        return new AgentDashboardResponse(
                leadRepository.count(),
                leadRepository.countByAssignedAgent(agent),
                callLogRepository.countByAgentAndCreatedAtBetween(agent, start, end),
                leadRepository.countByAssignedAgentAndFollowupDateBetween(agent, start, end)
        );
    }
}
