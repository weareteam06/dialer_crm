package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.CallQueue;
import com.contactcenter.crm.entity.QueueAgent;
import com.contactcenter.crm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QueueAgentRepository extends JpaRepository<QueueAgent, Long> {
    List<QueueAgent> findByQueueAndActiveTrue(CallQueue queue);
    Optional<QueueAgent> findByQueueAndAgent(CallQueue queue, User agent);
}
