package com.contactcenter.crm.controller;

import com.contactcenter.crm.dto.CallDtos.*;
import com.contactcenter.crm.service.CallService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/call")
@RequiredArgsConstructor
public class CallController {
    private final CallService service;

    @PostMapping("/manual")
    @PreAuthorize("@rbac.has(authentication,'CALL_MANAGE')")
    public ManualCallResponse manual(@Valid @RequestBody ManualCallRequest request) {
        return service.manualCall(request);
    }
}
