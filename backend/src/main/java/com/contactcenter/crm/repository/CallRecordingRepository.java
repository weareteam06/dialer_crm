package com.contactcenter.crm.repository;

import com.contactcenter.crm.entity.CallRecording;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CallRecordingRepository extends JpaRepository<CallRecording, Long> {
    List<CallRecording> findAllByOrderByCreatedAtDesc();
}
