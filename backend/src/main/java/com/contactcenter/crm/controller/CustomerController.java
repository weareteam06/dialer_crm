package com.contactcenter.crm.controller;

import com.contactcenter.crm.dto.CustomerDtos.*;
import com.contactcenter.crm.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
@PreAuthorize("@rbac.has(authentication,'CUSTOMER_READ')")
public class CustomerController {
    private final CustomerService service;

    @GetMapping
    public List<CustomerResponse> all() {
        return service.findAll();
    }

    @PostMapping
    @PreAuthorize("@rbac.has(authentication,'CUSTOMER_MANAGE')")
    public CustomerResponse create(@Valid @RequestBody CustomerRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("@rbac.has(authentication,'CUSTOMER_MANAGE')")
    public CustomerResponse update(@PathVariable Long id, @Valid @RequestBody CustomerRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@rbac.has(authentication,'CUSTOMER_MANAGE')")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
