package com.contactcenter.crm.controller;

import com.contactcenter.crm.dto.LeadDtos.*;
import com.contactcenter.crm.service.LeadService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leads")
@RequiredArgsConstructor
@PreAuthorize("@rbac.has(authentication,'LEAD_READ')")
public class LeadController {
    private final LeadService service;

    @GetMapping
    public List<LeadResponse> all() {
        return service.findAll();
    }

    @PostMapping
    @PreAuthorize("@rbac.has(authentication,'LEAD_MANAGE')")
    public LeadResponse create(@Valid @RequestBody LeadRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("@rbac.has(authentication,'LEAD_MANAGE')")
    public LeadResponse update(@PathVariable Long id, @Valid @RequestBody LeadRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@rbac.has(authentication,'LEAD_MANAGE')")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
