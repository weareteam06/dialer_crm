package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.Lead;
import com.contactcenter.crm.entity.LeadSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeadSkillRepository extends JpaRepository<LeadSkill, Long> {
    List<LeadSkill> findByLead(Lead lead);
}
