package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.Campaign;
import com.contactcenter.crm.entity.DialerAttempt;
import com.contactcenter.crm.entity.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;

public interface DialerAttemptRepository extends JpaRepository<DialerAttempt, Long> {
    long countByLeadAndCampaign(Lead lead, Campaign campaign);
    Optional<DialerAttempt> findFirstByLeadAndCompletedFalseOrderByScheduledAtDesc(Lead lead);

    @Query("select count(a) from DialerAttempt a where a.campaign = :campaign and a.attemptedAt between :start and :end")
    long countAttempted(Campaign campaign, Instant start, Instant end);
}
