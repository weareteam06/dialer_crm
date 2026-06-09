package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.Lead;
import com.contactcenter.crm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;

public interface LeadRepository extends JpaRepository<Lead, Long> {
    long countByAssignedAgent(User assignedAgent);
    long countByAssignedAgentAndFollowupDateBetween(User agent, Instant start, Instant end);

    @Query("select count(l) from Lead l where l.assignedAgent = :agent and l.createdAt between :start and :end")
    long countAssignedToday(User agent, Instant start, Instant end);

    @Query("select l from Lead l where l.campaign.id = :campaignId and l.status in (com.contactcenter.crm.entity.LeadStatus.NEW, com.contactcenter.crm.entity.LeadStatus.CALLBACK) order by l.priority desc, l.followupDate asc nulls first, l.leadId asc")
    List<Lead> dialableLeads(Long campaignId);
}
