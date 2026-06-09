package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.AgentReservation;
import com.contactcenter.crm.entity.AgentReservationStatus;
import com.contactcenter.crm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AgentReservationRepository extends JpaRepository<AgentReservation, Long> {
    Optional<AgentReservation> findFirstByAgentAndStatusAndExpiresAtAfter(User agent, AgentReservationStatus status, Instant now);
    List<AgentReservation> findByStatusAndExpiresAtBefore(AgentReservationStatus status, Instant now);
}
