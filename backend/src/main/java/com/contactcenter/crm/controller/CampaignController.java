package com.contactcenter.crm.controller;

import com.contactcenter.crm.dto.CampaignDtos.*;
import com.contactcenter.crm.service.CampaignService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campaigns")
@RequiredArgsConstructor
@PreAuthorize("@rbac.has(authentication,'CAMPAIGN_MANAGE')")
public class CampaignController {
    private final CampaignService service;

    @GetMapping
    public List<CampaignResponse> all() {
        return service.findAll();
    }

    @PostMapping
    public CampaignResponse create(@Valid @RequestBody CampaignRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public CampaignResponse update(@PathVariable Long id, @Valid @RequestBody CampaignRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
