package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.TelephonyDtos.AgentReportResponse;
import com.contactcenter.crm.entity.Call;
import com.contactcenter.crm.repository.CallRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {
    private final CallRepository callRepository;
    private final AgentStateService agentStateService;
    private final QueueService queueService;

    public byte[] callCsv(Instant start, Instant end) {
        var rows = new StringBuilder("id,phoneNumber,status,agentId,campaignId,startTime,answerTime,endTime,duration\n");
        callRepository.report(start, end).forEach(call -> rows.append(call.getId()).append(',')
                .append(call.getPhoneNumber()).append(',')
                .append(call.getCallStatus()).append(',')
                .append(call.getAgent() == null ? "" : call.getAgent().getId()).append(',')
                .append(call.getCampaign() == null ? "" : call.getCampaign().getId()).append(',')
                .append(call.getStartTime()).append(',')
                .append(call.getAnswerTime()).append(',')
                .append(call.getEndTime()).append(',')
                .append(call.getDuration() == null ? "" : call.getDuration()).append('\n'));
        return rows.toString().getBytes(StandardCharsets.UTF_8);
    }

    public byte[] agentCsv() {
        var rows = new StringBuilder("agentId,username,talkTime,pauseTime,waitTime,wrapTime\n");
        agentStateService.report().forEach(report -> rows.append(report.agentId()).append(',')
                .append(report.username()).append(',')
                .append(report.talkTime()).append(',')
                .append(report.pauseTime()).append(',')
                .append(report.waitTime()).append(',')
                .append(report.wrapTime()).append('\n'));
        return rows.toString().getBytes(StandardCharsets.UTF_8);
    }

    public byte[] campaignCsv(Instant start, Instant end) {
        var rows = new StringBuilder("campaignId,totalCalls,answered,failed\n");
        callRepository.report(start, end).stream()
                .collect(java.util.stream.Collectors.groupingBy(call -> call.getCampaign() == null ? 0L : call.getCampaign().getId()))
                .forEach((campaignId, calls) -> rows.append(campaignId).append(',')
                        .append(calls.size()).append(',')
                        .append(calls.stream().filter(call -> "ANSWERED".equals(call.getCallStatus().name())).count()).append(',')
                        .append(calls.stream().filter(call -> "FAILED".equals(call.getCallStatus().name())).count()).append('\n'));
        return rows.toString().getBytes(StandardCharsets.UTF_8);
    }

    public byte[] callsExcel(Instant start, Instant end) {
        try (var workbook = new XSSFWorkbook(); var out = new ByteArrayOutputStream()) {
            var sheet = workbook.createSheet("Calls");
            var header = sheet.createRow(0);
            var columns = List.of("ID", "Phone", "Status", "Agent", "Campaign", "Start", "Answer", "End", "Duration");
            for (int i = 0; i < columns.size(); i++) header.createCell(i).setCellValue(columns.get(i));
            var calls = callRepository.report(start, end);
            for (int i = 0; i < calls.size(); i++) {
                Call call = calls.get(i);
                var row = sheet.createRow(i + 1);
                row.createCell(0).setCellValue(call.getId());
                row.createCell(1).setCellValue(call.getPhoneNumber());
                row.createCell(2).setCellValue(call.getCallStatus().name());
                row.createCell(3).setCellValue(call.getAgent() == null ? "" : call.getAgent().getUsername());
                row.createCell(4).setCellValue(call.getCampaign() == null ? "" : call.getCampaign().getCampaignName());
                row.createCell(5).setCellValue(String.valueOf(call.getStartTime()));
                row.createCell(6).setCellValue(String.valueOf(call.getAnswerTime()));
                row.createCell(7).setCellValue(String.valueOf(call.getEndTime()));
                row.createCell(8).setCellValue(call.getDuration() == null ? 0 : call.getDuration());
            }
            workbook.write(out);
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to generate Excel report", ex);
        }
    }

    public List<AgentReportResponse> agentReport() {
        return agentStateService.report();
    }
}
