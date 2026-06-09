package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.TelephonyDtos.*;
import com.contactcenter.crm.entity.CallStatus;
import com.contactcenter.crm.entity.CallQueue;
import com.contactcenter.crm.entity.QueueAgent;
import com.contactcenter.crm.exception.BadRequestException;
import com.contactcenter.crm.exception.NotFoundException;
import com.contactcenter.crm.repository.*;
import com.contactcenter.crm.telephony.RealtimeWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QueueService {
    private final CallQueueRepository queueRepository;
    private final QueueAgentRepository queueAgentRepository;
    private final CampaignRepository campaignRepository;
    private final UserRepository userRepository;
    private final CallRepository callRepository;
    private final TelephonyMapper mapper;
    private final RealtimeWebSocketHandler realtime;

    public List<QueueResponse> findAll() {
        return queueRepository.findAll().stream()
                .map(queue -> mapper.queue(queue, queueAgentRepository.findByQueueAndActiveTrue(queue).size()))
                .toList();
    }

    @Transactional
    public QueueResponse create(QueueRequest request) {
        if (queueRepository.existsByQueueName(request.queueName())) {
            throw new BadRequestException("Queue already exists");
        }
        var queue = new CallQueue();
        apply(queue, request);
        return mapper.queue(queueRepository.save(queue), 0);
    }

    @Transactional
    public QueueResponse update(Long id, QueueRequest request) {
        var queue = get(id);
        apply(queue, request);
        return mapper.queue(queue, queueAgentRepository.findByQueueAndActiveTrue(queue).size());
    }

    @Transactional
    public void delete(Long id) {
        get(id).setDeleted(true);
    }

    @Transactional
    public QueueResponse assignAgent(Long id, QueueAgentRequest request) {
        var queue = get(id);
        var agent = userRepository.findById(request.agentId()).orElseThrow(() -> new NotFoundException("Agent not found"));
        var assignment = queueAgentRepository.findByQueueAndAgent(queue, agent).orElseGet(QueueAgent::new);
        assignment.setQueue(queue);
        assignment.setAgent(agent);
        assignment.setActive(true);
        queueAgentRepository.save(assignment);
        var response = mapper.queue(queue, queueAgentRepository.findByQueueAndActiveTrue(queue).size());
        realtime.broadcast("QUEUE_STATUS", response);
        return response;
    }

    public List<QueueSummaryResponse> summary() {
        var activeCalls = callRepository.countByCallStatus(CallStatus.ANSWERED) + callRepository.countByCallStatus(CallStatus.RINGING);
        var waiting = callRepository.countByCallStatus(CallStatus.INITIATED);
        return queueRepository.findAll().stream()
                .map(queue -> new QueueSummaryResponse(queue.getId(), queue.getQueueName(),
                        queueAgentRepository.findByQueueAndActiveTrue(queue).size(), activeCalls, waiting))
                .toList();
    }

    private CallQueue get(Long id) {
        return queueRepository.findById(id).orElseThrow(() -> new NotFoundException("Queue not found"));
    }

    private void apply(CallQueue queue, QueueRequest request) {
        queue.setQueueName(request.queueName());
        queue.setQueueType(request.queueType());
        queue.setActive(request.active());
        queue.setCampaign(request.campaignId() == null ? null : campaignRepository.findById(request.campaignId())
                .orElseThrow(() -> new NotFoundException("Campaign not found")));
    }
}
