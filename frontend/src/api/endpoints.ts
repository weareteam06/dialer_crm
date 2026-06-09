import { api } from './client';
import type { AgentProductivity, AgentReport, AgentState, AgentStateType, CallQueue, Campaign, CampaignPerformance, Dashboard, DialerConfig, DialerMode, DialerTick, DistributionStrategy, Customer, Lead, Permission, Recording, SupervisorLive, TelephonyCall, User, UserPermissionSet } from '../types/domain';

export const authApi = {
  login: (username: string, password: string) => api.post('/api/auth/login', { username, password }),
  logout: (refreshToken: string) => api.post('/api/auth/logout', { refreshToken })
};

export const usersApi = {
  list: () => api.get<User[]>('/api/users'),
  create: (payload: Omit<User, 'id'> & { password: string }) => api.post<User>('/api/users', payload),
  update: (id: number, payload: Omit<User, 'id' | 'username'>) => api.put<User>(`/api/users/${id}`, payload),
  resetPassword: (id: number, password: string) => api.post(`/api/users/${id}/reset-password`, { password }),
  delete: (id: number) => api.delete(`/api/users/${id}`)
};

export const customersApi = {
  list: () => api.get<Customer[]>('/api/customers'),
  create: (payload: Omit<Customer, 'id'>) => api.post<Customer>('/api/customers', payload),
  update: (id: number, payload: Omit<Customer, 'id'>) => api.put<Customer>(`/api/customers/${id}`, payload),
  delete: (id: number) => api.delete(`/api/customers/${id}`)
};

export const campaignsApi = {
  list: () => api.get<Campaign[]>('/api/campaigns'),
  create: (payload: Omit<Campaign, 'id'>) => api.post<Campaign>('/api/campaigns', payload),
  update: (id: number, payload: Omit<Campaign, 'id'>) => api.put<Campaign>(`/api/campaigns/${id}`, payload),
  delete: (id: number) => api.delete(`/api/campaigns/${id}`)
};

export const leadsApi = {
  list: () => api.get<Lead[]>('/api/leads'),
  create: (payload: Omit<Lead, 'leadId'>) => api.post<Lead>('/api/leads', payload),
  update: (id: number, payload: Omit<Lead, 'leadId'>) => api.put<Lead>(`/api/leads/${id}`, payload),
  delete: (id: number) => api.delete(`/api/leads/${id}`)
};

export const dashboardApi = {
  agent: () => api.get<Dashboard>('/api/dashboard/agent')
};

export const callApi = {
  manual: (phoneNumber: string) => api.post('/api/call/manual', { phoneNumber }),
  list: () => api.get<TelephonyCall[]>('/api/calls')
};

export const recordingsApi = {
  list: () => api.get<Recording[]>('/api/recordings')
};

export const agentsApi = {
  states: () => api.get<AgentState[]>('/api/agents/states'),
  setState: (agentId: number, state: AgentStateType) => api.post<AgentState>(`/api/agents/${agentId}/state`, { state })
};

export const queuesApi = {
  list: () => api.get<CallQueue[]>('/api/queues'),
  create: (payload: Omit<CallQueue, 'id' | 'agentCount'>) => api.post<CallQueue>('/api/queues', payload),
  assignAgent: (queueId: number, agentId: number) => api.post<CallQueue>(`/api/queues/${queueId}/agents`, { agentId }),
  summary: () => api.get('/api/queues/summary')
};

export const supervisorApi = {
  live: () => api.get<SupervisorLive>('/api/supervisor/live')
};

export const reportsApi = {
  agents: () => api.get<AgentReport[]>('/api/reports/agents'),
  exportCalls: (format: 'csv' | 'excel') => api.get(`/api/reports/calls/export?format=${format}`, { responseType: 'blob' }),
  exportAgents: () => api.get('/api/reports/agents/export', { responseType: 'blob' }),
  exportCampaigns: () => api.get('/api/reports/campaigns/export', { responseType: 'blob' })
};

export const dialerApi = {
  campaigns: () => api.get<DialerConfig[]>('/api/dialer/campaigns'),
  saveConfig: (payload: {
    campaignId: number;
    mode: DialerMode;
    distributionStrategy: DistributionStrategy;
    maxAttempts: number;
    retryDelayMinutes: number;
    safetyFactor: number;
    maxAbandonRate: number;
    startCron?: string;
    stopCron?: string;
  }) => api.post<DialerConfig>('/api/dialer/campaigns', payload),
  start: (campaignId: number) => api.post(`/api/dialer/campaigns/${campaignId}/start`),
  pause: (campaignId: number) => api.post(`/api/dialer/campaigns/${campaignId}/pause`),
  resume: (campaignId: number) => api.post(`/api/dialer/campaigns/${campaignId}/resume`),
  stop: (campaignId: number) => api.post(`/api/dialer/campaigns/${campaignId}/stop`),
  tick: (campaignId: number) => api.post<DialerTick>(`/api/dialer/campaigns/${campaignId}/tick`),
  agentProductivity: () => api.get<AgentProductivity[]>('/api/dialer/reports/agents'),
  campaignPerformance: () => api.get<CampaignPerformance[]>('/api/dialer/reports/campaigns')
};

export const rbacApi = {
  getUserPermissions: (userId: number) => api.get<UserPermissionSet>(`/api/rbac/users/${userId}/permissions`),
  updateUserPermissions: (userId: number, permissions: Permission[]) =>
    api.put<UserPermissionSet>(`/api/rbac/users/${userId}/permissions`, { permissions })
};
