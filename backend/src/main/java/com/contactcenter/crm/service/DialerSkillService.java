package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.DialerDtos.*;
import com.contactcenter.crm.entity.AgentSkill;
import com.contactcenter.crm.entity.LeadSkill;
import com.contactcenter.crm.exception.BadRequestException;
import com.contactcenter.crm.repository.AgentSkillRepository;
import com.contactcenter.crm.repository.LeadRepository;
import com.contactcenter.crm.repository.LeadSkillRepository;
import com.contactcenter.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DialerSkillService {
    private final AgentSkillRepository agentSkillRepository;
    private final LeadSkillRepository leadSkillRepository;
    private final UserRepository userRepository;
    private final LeadRepository leadRepository;

    @Transactional
    public void assignAgentSkill(SkillRequest request) {
        if (request.skill() == null || request.skill().isBlank()) {
            throw new BadRequestException("Skill is required");
        }
        var agent = userRepository.findById(request.agentId()).orElseThrow();
        if (agentSkillRepository.existsByAgentAndSkillIgnoreCase(agent, request.skill())) {
            return;
        }
        var skill = new AgentSkill();
        skill.setAgent(agent);
        skill.setSkill(request.skill().trim());
        agentSkillRepository.save(skill);
    }

    @Transactional
    public void assignLeadSkill(LeadSkillRequest request) {
        if (request.skill() == null || request.skill().isBlank()) {
            throw new BadRequestException("Skill is required");
        }
        var lead = leadRepository.findById(request.leadId()).orElseThrow();
        var skill = new LeadSkill();
        skill.setLead(lead);
        skill.setSkill(request.skill().trim());
        leadSkillRepository.save(skill);
    }
}
