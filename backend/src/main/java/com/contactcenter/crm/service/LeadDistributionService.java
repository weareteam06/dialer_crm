package com.contactcenter.crm.service;

import com.contactcenter.crm.entity.*;
import com.contactcenter.crm.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class LeadDistributionService {
    private final LeadRepository leadRepository;
    private final DialerAttemptRepository attemptRepository;
    private final AgentSkillRepository agentSkillRepository;
    private final LeadSkillRepository leadSkillRepository;
    private final CallRepository callRepository;
    private final AtomicInteger roundRobinCursor = new AtomicInteger();

    public List<Lead> selectLeads(CampaignDialerConfig config, List<User> agents, int count) {
        var now = Instant.now();
        var leads = leadRepository.dialableLeads(config.getCampaign().getId()).stream()
                .filter(lead -> attemptRepository.countByLeadAndCampaign(lead, config.getCampaign()) < config.getMaxAttempts())
                .filter(lead -> attemptRepository.findFirstByLeadAndCompletedFalseOrderByScheduledAtDesc(lead)
                        .map(attempt -> !attempt.getScheduledAt().isAfter(now))
                        .orElse(true))
                .toList();

        if (config.getDistributionStrategy() == DistributionStrategy.PRIORITY_BASED) {
            leads = leads.stream().sorted(Comparator.comparing(Lead::getPriority).reversed()).toList();
        }
        if (config.getDistributionStrategy() == DistributionStrategy.SKILL_BASED) {
            leads = skillMatched(leads, agents);
        }
        if (config.getDistributionStrategy() == DistributionStrategy.ROUND_ROBIN && !leads.isEmpty()) {
            var cursor = Math.floorMod(roundRobinCursor.getAndIncrement(), leads.size());
            leads = java.util.stream.Stream.concat(leads.stream().skip(cursor), leads.stream().limit(cursor)).toList();
        }
        if (config.getDistributionStrategy() == DistributionStrategy.LEAST_USED_AGENT) {
            agents.sort(Comparator.comparingLong(callRepository::countByAgent));
        }
        return leads.stream().limit(count).toList();
    }

    private List<Lead> skillMatched(List<Lead> leads, List<User> agents) {
        var agentSkills = agents.stream()
                .flatMap(agent -> agentSkillRepository.findByAgent(agent).stream())
                .map(skill -> skill.getSkill().toLowerCase())
                .collect(java.util.stream.Collectors.toSet());
        return leads.stream()
                .filter(lead -> requiredSkills(lead).isEmpty() || agentSkills.containsAll(requiredSkills(lead)))
                .toList();
    }

    private Set<String> requiredSkills(Lead lead) {
        return leadSkillRepository.findByLead(lead).stream()
                .map(skill -> skill.getSkill().toLowerCase())
                .collect(java.util.stream.Collectors.toSet());
    }
}
