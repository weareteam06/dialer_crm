package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.TelephonyDtos.RecordingResponse;
import com.contactcenter.crm.entity.CallRecording;
import com.contactcenter.crm.repository.CallRecordingRepository;
import com.contactcenter.crm.repository.CallRepository;
import com.contactcenter.crm.telephony.AsteriskAriProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecordingService {
    private final CallRecordingRepository repository;
    private final CallRepository callRepository;
    private final TelephonyMapper mapper;
    private final AsteriskAriProperties properties;

    public List<RecordingResponse> findAll() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(mapper::recording).toList();
    }

    @Transactional
    public RecordingResponse register(Long callId, String fileName, Long duration) {
        var call = callRepository.findById(callId).orElseThrow();
        var path = Path.of(properties.recordingsPath(), fileName);
        var recording = new CallRecording();
        recording.setCall(call);
        recording.setFilePath(path.toString());
        recording.setDuration(duration);
        recording.setSize(size(path));
        call.setRecordingFile(path.toString());
        return mapper.recording(repository.save(recording));
    }

    private Long size(Path path) {
        try {
            return Files.exists(path) ? Files.size(path) : 0L;
        } catch (Exception ex) {
            return 0L;
        }
    }
}
