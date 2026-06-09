package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.LeadDtos.*;
import com.contactcenter.crm.entity.Lead;
import com.contactcenter.crm.exception.NotFoundException;
import com.contactcenter.crm.repository.LeadRepository;
import com.contactcenter.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LeadService {
    private final LeadRepository repository;
    private final CustomerService customerService;
    private final CampaignService campaignService;
    private final UserRepository userRepository;

    public List<LeadResponse> findAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public LeadResponse create(LeadRequest request) {
        return toResponse(repository.save(apply(new Lead(), request)));
    }

    @Transactional
    public LeadResponse update(Long id, LeadRequest request) {
        return toResponse(apply(get(id), request));
    }

    @Transactional
    public void delete(Long id) {
        get(id).setDeleted(true);
    }

    public Lead get(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Lead not found"));
    }

    private Lead apply(Lead lead, LeadRequest request) {
        lead.setCustomer(customerService.get(request.customerId()));
        lead.setCampaign(campaignService.get(request.campaignId()));
        lead.setStatus(request.status());
        lead.setPriority(request.priority());
        lead.setFollowupDate(request.followupDate());
        lead.setNotes(request.notes());
        lead.setAssignedAgent(request.assignedAgentId() == null ? null : userRepository.findById(request.assignedAgentId())
                .orElseThrow(() -> new NotFoundException("Assigned agent not found")));
        return lead;
    }

    private LeadResponse toResponse(Lead lead) {
        var agentId = lead.getAssignedAgent() == null ? null : lead.getAssignedAgent().getId();
        return new LeadResponse(lead.getLeadId(), lead.getCustomer().getId(), lead.getCampaign().getId(),
                lead.getStatus(), lead.getPriority(), agentId, lead.getFollowupDate(), lead.getNotes());
    }
}
