package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.CallLog;
import com.contactcenter.crm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;

public interface CallLogRepository extends JpaRepository<CallLog, String> {
    long countByAgentAndCreatedAtBetween(User agent, Instant start, Instant end);
}
