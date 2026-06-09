package com.contactcenter.crm.service;

import com.contactcenter.crm.entity.AgentStateType;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class DialerRealtimeCacheService {
    private static final String AVAILABLE_AGENTS = "dialer:agents:available";
    private static final String COUNTER_PREFIX = "dialer:counters:";

    private final StringRedisTemplate redis;

    public void setAgentState(Long agentId, AgentStateType state) {
        if (state == AgentStateType.READY) {
            redis.opsForSet().add(AVAILABLE_AGENTS, String.valueOf(agentId));
        } else {
            redis.opsForSet().remove(AVAILABLE_AGENTS, String.valueOf(agentId));
        }
        redis.opsForValue().set("dialer:agent:" + agentId + ":state", state.name(), Duration.ofMinutes(30));
    }

    public Set<String> availableAgentIds() {
        return redis.opsForSet().members(AVAILABLE_AGENTS);
    }

    public void incrementCounter(Long campaignId, String name) {
        redis.opsForValue().increment(COUNTER_PREFIX + campaignId + ":" + name);
    }

    public String counter(Long campaignId, String name) {
        var value = redis.opsForValue().get(COUNTER_PREFIX + campaignId + ":" + name);
        return value == null ? "0" : value;
    }
}
