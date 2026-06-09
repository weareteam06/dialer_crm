package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.CampaignDtos.*;
import com.contactcenter.crm.entity.Campaign;
import com.contactcenter.crm.exception.NotFoundException;
import com.contactcenter.crm.repository.CampaignRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CampaignService {
    private final CampaignRepository repository;

    public List<CampaignResponse> findAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public CampaignResponse create(CampaignRequest request) {
        return toResponse(repository.save(apply(new Campaign(), request)));
    }

    @Transactional
    public CampaignResponse update(Long id, CampaignRequest request) {
        return toResponse(apply(get(id), request));
    }

    @Transactional
    public void delete(Long id) {
        get(id).setDeleted(true);
    }

    public Campaign get(Long id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("Campaign not found"));
    }

    private Campaign apply(Campaign campaign, CampaignRequest request) {
        campaign.setCampaignName(request.campaignName());
        campaign.setCampaignType(request.campaignType());
        campaign.setActive(request.active());
        campaign.setStartDate(request.startDate());
        campaign.setEndDate(request.endDate());
        return campaign;
    }

    private CampaignResponse toResponse(Campaign c) {
        return new CampaignResponse(c.getId(), c.getCampaignName(), c.getCampaignType(), c.isActive(), c.getStartDate(), c.getEndDate());
    }
}
