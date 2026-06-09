package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.Campaign;
import com.contactcenter.crm.entity.CampaignDialerConfig;
import com.contactcenter.crm.entity.CampaignDialerState;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CampaignDialerConfigRepository extends JpaRepository<CampaignDialerConfig, Long> {
    Optional<CampaignDialerConfig> findByCampaign(Campaign campaign);
    Optional<CampaignDialerConfig> findByCampaignId(Long campaignId);
    List<CampaignDialerConfig> findByState(CampaignDialerState state);
}
