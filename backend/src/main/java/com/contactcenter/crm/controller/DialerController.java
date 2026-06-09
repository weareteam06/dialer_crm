package com.contactcenter.crm.controller;

import com.contactcenter.crm.dto.DialerDtos.*;
import com.contactcenter.crm.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dialer")
@RequiredArgsConstructor
@PreAuthorize("@rbac.has(authentication,'DIALER_MANAGE')")
public class DialerController {
    private final DialerEngineService engineService;
    private final DispositionService dispositionService;
    private final DialerSkillService skillService;
    private final DialerReportService reportService;

    @GetMapping("/campaigns")
    public List<DialerConfigResponse> campaigns() {
        return engineService.configs();
    }

    @PostMapping("/campaigns")
    public DialerConfigResponse saveConfig(@Valid @RequestBody DialerConfigRequest request) {
        return engineService.saveConfig(request);
    }

    @PostMapping("/campaigns/{campaignId}/start")
    public DialerActionResponse start(@PathVariable Long campaignId) {
        return engineService.start(campaignId);
    }

    @PostMapping("/campaigns/{campaignId}/pause")
    public DialerActionResponse pause(@PathVariable Long campaignId) {
        return engineService.pause(campaignId);
    }

    @PostMapping("/campaigns/{campaignId}/resume")
    public DialerActionResponse resume(@PathVariable Long campaignId) {
        return engineService.resume(campaignId);
    }

    @PostMapping("/campaigns/{campaignId}/stop")
    public DialerActionResponse stop(@PathVariable Long campaignId) {
        return engineService.stop(campaignId);
    }

    @PostMapping("/campaigns/{campaignId}/tick")
    public DialerTickResponse tick(@PathVariable Long campaignId) {
        return engineService.tick(campaignId);
    }

    @PostMapping("/dispositions")
    @PreAuthorize("@rbac.has(authentication,'DISPOSITION_MANAGE')")
    public DispositionResponse disposition(@Valid @RequestBody DispositionRequest request) {
        return dispositionService.create(request);
    }

    @PostMapping("/skills/agents")
    public void agentSkill(@Valid @RequestBody SkillRequest request) {
        skillService.assignAgentSkill(request);
    }

    @PostMapping("/skills/leads")
    public void leadSkill(@Valid @RequestBody LeadSkillRequest request) {
        skillService.assignLeadSkill(request);
    }

    @GetMapping("/reports/agents")
    public List<AgentProductivityResponse> agentProductivity() {
        return reportService.agentProductivity();
    }

    @GetMapping("/reports/campaigns")
    public List<CampaignPerformanceResponse> campaignPerformance() {
        return reportService.campaignPerformance();
    }
}
