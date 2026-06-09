package com.contactcenter.crm.controller;

import com.contactcenter.crm.dto.DashboardDtos.AgentDashboardResponse;
import com.contactcenter.crm.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService service;

    @GetMapping("/agent")
    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR','AGENT')")
    public AgentDashboardResponse agent() {
        return service.agentDashboard();
    }
}
