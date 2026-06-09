package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.CustomerDtos.*;
import com.contactcenter.crm.entity.Customer;
import com.contactcenter.crm.exception.NotFoundException;
import com.contactcenter.crm.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {
    private final CustomerRepository repository;

    public List<CustomerResponse> findAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        return toResponse(repository.save(apply(new Customer(), request)));
    }

    @Transactional
    public CustomerResponse update(Long id, CustomerRequest request) {
        return toResponse(apply(get(id), request));
    }

    @Transactional
    public void delete(Long id) {
        get(id).setDeleted(true);
    }

    public Customer get(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Customer not found"));
    }

    private Customer apply(Customer customer, CustomerRequest request) {
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setMobile(request.mobile());
        customer.setAlternateMobile(request.alternateMobile());
        customer.setEmail(request.email());
        customer.setCity(request.city());
        customer.setState(request.state());
        customer.setSource(request.source());
        customer.setRemarks(request.remarks());
        return customer;
    }

    private CustomerResponse toResponse(Customer c) {
        return new CustomerResponse(c.getId(), c.getFirstName(), c.getLastName(), c.getMobile(), c.getAlternateMobile(),
                c.getEmail(), c.getCity(), c.getState(), c.getSource(), c.getRemarks(), c.getCreatedAt(), c.getUpdatedAt());
    }
}
