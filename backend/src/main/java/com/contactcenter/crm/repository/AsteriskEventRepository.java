package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.AsteriskEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AsteriskEventRepository extends JpaRepository<AsteriskEvent, Long> {
    List<AsteriskEvent> findTop200ByOrderByReceivedAtDesc();
}
