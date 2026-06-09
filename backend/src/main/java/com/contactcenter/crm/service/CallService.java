package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.CallDtos.*;
import com.contactcenter.crm.entity.CallLog;
import com.contactcenter.crm.repository.CallLogRepository;
import com.contactcenter.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CallService {
    private final CallLogRepository repository;
    private final UserRepository userRepository;
    private final TelephonyCallService telephonyCallService;

    @Transactional
    public ManualCallResponse manualCall(ManualCallRequest request) {
        var telephonyCall = telephonyCallService.createManualCall(request);
        var call = new CallLog();
        call.setCallId("CALL-" + telephonyCall.callId());
        call.setPhoneNumber(request.phoneNumber());
        call.setStatus("INITIATED");
        var username = SecurityContextHolder.getContext().getAuthentication().getName();
        userRepository.findByUsername(username).ifPresent(call::setAgent);
        repository.save(call);
        return telephonyCall;
    }
}
