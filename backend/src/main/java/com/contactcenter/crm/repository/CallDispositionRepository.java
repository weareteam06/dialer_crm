package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.CallDisposition;
import com.contactcenter.crm.entity.Campaign;
import com.contactcenter.crm.entity.DispositionCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;

public interface CallDispositionRepository extends JpaRepository<CallDisposition, Long> {
    long countByCode(DispositionCode code);

    @Query("select count(d) from CallDisposition d where d.call.campaign = :campaign and d.code = :code and d.createdAt between :start and :end")
    long countByCampaignAndCode(Campaign campaign, DispositionCode code, Instant start, Instant end);
}
