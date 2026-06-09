package com.contactcenter.crm.controller;

import com.contactcenter.crm.dto.TelephonyDtos.*;
import com.contactcenter.crm.entity.AgentStateType;
import com.contactcenter.crm.entity.CallStatus;
import com.contactcenter.crm.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequiredArgsConstructor
@PreAuthorize("@rbac.has(authentication,'CALL_MANAGE')")
public class TelephonyController {
    private final TelephonyCallService callService;
    private final TelephonyEventService eventService;
    private final RecordingService recordingService;
    private final AgentStateService agentStateService;
    private final QueueService queueService;
    private final SupervisorDashboardService supervisorDashboardService;
    private final ReportService reportService;

    @GetMapping("/api/calls")
    public List<CallResponse> calls() {
        return callService.recent();
    }

    @PutMapping("/api/calls/{id}/status")
    public CallResponse updateCallStatus(@PathVariable Long id, @RequestParam CallStatus status) {
        return callService.updateStatus(id, status);
    }

    @GetMapping("/api/asterisk/events")
    public List<AsteriskEventResponse> events() {
        return eventService.recent();
    }

    @GetMapping("/api/recordings")
    public List<RecordingResponse> recordings() {
        return recordingService.findAll();
    }

    @PostMapping("/api/recordings")
    public RecordingResponse registerRecording(@RequestParam Long callId, @RequestParam String fileName,
                                               @RequestParam(required = false) Long duration) {
        return recordingService.register(callId, fileName, duration);
    }

    @GetMapping("/api/agents/states")
    public List<AgentStateResponse> agentStates() {
        return agentStateService.recent();
    }

    @PostMapping("/api/agents/{agentId}/state")
    public AgentStateResponse setAgentState(@PathVariable Long agentId, @Valid @RequestBody AgentStateRequest request) {
        return agentStateService.setState(agentId, request.state());
    }

    @GetMapping("/api/queues")
    public List<QueueResponse> queues() {
        return queueService.findAll();
    }

    @PostMapping("/api/queues")
    @PreAuthorize("@rbac.has(authentication,'QUEUE_MANAGE')")
    public QueueResponse createQueue(@Valid @RequestBody QueueRequest request) {
        return queueService.create(request);
    }

    @PutMapping("/api/queues/{id}")
    @PreAuthorize("@rbac.has(authentication,'QUEUE_MANAGE')")
    public QueueResponse updateQueue(@PathVariable Long id, @Valid @RequestBody QueueRequest request) {
        return queueService.update(id, request);
    }

    @PostMapping("/api/queues/{id}/agents")
    @PreAuthorize("@rbac.has(authentication,'QUEUE_MANAGE')")
    public QueueResponse assignAgent(@PathVariable Long id, @Valid @RequestBody QueueAgentRequest request) {
        return queueService.assignAgent(id, request);
    }

    @GetMapping("/api/queues/summary")
    public List<QueueSummaryResponse> queueSummary() {
        return queueService.summary();
    }

    @GetMapping("/api/supervisor/live")
    @PreAuthorize("@rbac.has(authentication,'SUPERVISOR_VIEW')")
    public SupervisorDashboardResponse supervisorLive() {
        return supervisorDashboardService.live();
    }

    @GetMapping("/api/reports/agents")
    public List<AgentReportResponse> agentReport() {
        return reportService.agentReport();
    }

    @GetMapping("/api/reports/calls/export")
    public ResponseEntity<byte[]> callReportExport(@RequestParam(defaultValue = "csv") String format,
                                                   @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant start,
                                                   @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant end) {
        var excel = "excel".equalsIgnoreCase(format) || "xlsx".equalsIgnoreCase(format);
        var body = excel ? reportService.callsExcel(start, end) : reportService.callCsv(start, end);
        return download(body, excel ? "call-report.xlsx" : "call-report.csv",
                excel ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "text/csv");
    }

    @GetMapping("/api/reports/agents/export")
    public ResponseEntity<byte[]> agentReportExport() {
        return download(reportService.agentCsv(), "agent-report.csv", "text/csv");
    }

    @GetMapping("/api/reports/campaigns/export")
    public ResponseEntity<byte[]> campaignReportExport(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant start,
                                                       @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant end) {
        return download(reportService.campaignCsv(start, end), "campaign-report.csv", "text/csv");
    }

    private ResponseEntity<byte[]> download(byte[] body, String filename, String contentType) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.parseMediaType(contentType))
                .body(body);
    }
}
