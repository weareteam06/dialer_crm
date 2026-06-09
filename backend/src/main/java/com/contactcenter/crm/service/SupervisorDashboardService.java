package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.TelephonyDtos.SupervisorDashboardResponse;
import com.contactcenter.crm.entity.CallStatus;
import com.contactcenter.crm.repository.CallRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SupervisorDashboardService {
    private final TelephonyCallService callService;
    private final AgentStateService agentStateService;
    private final QueueService queueService;
    private final CallRepository callRepository;

    public SupervisorDashboardResponse live() {
        return new SupervisorDashboardResponse(
                callService.activeCalls(),
                callRepository.countByCallStatus(CallStatus.INITIATED),
                agentStateService.recent(),
                queueService.summary()
        );
    }
}
