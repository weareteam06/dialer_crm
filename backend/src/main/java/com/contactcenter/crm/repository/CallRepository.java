package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.Call;
import com.contactcenter.crm.entity.CallStatus;
import com.contactcenter.crm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;

public interface CallRepository extends JpaRepository<Call, Long> {
    List<Call> findTop100ByOrderByStartTimeDesc();
    long countByCallStatus(CallStatus status);
    long countByStartTimeBetween(Instant start, Instant end);
    long countByAgent(User agent);

    @Query("select c from Call c where c.callStatus in :statuses order by c.startTime desc")
    List<Call> findActive(List<CallStatus> statuses);

    @Query("select c from Call c where (:start is null or c.startTime >= :start) and (:end is null or c.startTime <= :end) order by c.startTime desc")
    List<Call> report(Instant start, Instant end);

    @Query("select coalesce(avg(c.duration), 0) from Call c where c.callStatus = com.contactcenter.crm.entity.CallStatus.HANGUP and c.answerTime is not null")
    double averageTalkTime();
}
