package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.AgentState;
import com.contactcenter.crm.entity.AgentStateType;
import com.contactcenter.crm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AgentStateRepository extends JpaRepository<AgentState, Long> {
    Optional<AgentState> findFirstByAgentAndEndedAtIsNullOrderByStartedAtDesc(User agent);
    List<AgentState> findTop100ByOrderByStartedAtDesc();

    @Query("select coalesce(sum(s.duration), 0) from AgentState s where s.agent = :agent and s.state = :state and s.startedAt between :start and :end")
    long sumDuration(User agent, AgentStateType state, Instant start, Instant end);
}
