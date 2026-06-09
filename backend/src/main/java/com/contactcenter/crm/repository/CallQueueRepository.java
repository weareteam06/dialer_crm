package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.CallQueue;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CallQueueRepository extends JpaRepository<CallQueue, Long> {
    boolean existsByQueueName(String queueName);
}
