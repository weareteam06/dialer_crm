package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.AgentSkill;
import com.contactcenter.crm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AgentSkillRepository extends JpaRepository<AgentSkill, Long> {
    List<AgentSkill> findByAgent(User agent);
    boolean existsByAgentAndSkillIgnoreCase(User agent, String skill);
}
