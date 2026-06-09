package com.contactcenter.crm.dto;

public final class DashboardDtos {
    private DashboardDtos() {}

    public record AgentDashboardResponse(long totalLeads, long assignedLeads, long todaysCalls, long todaysFollowups) {}
}
