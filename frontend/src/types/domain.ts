export type Role = 'ADMIN' | 'SUPERVISOR' | 'AGENT';
export type Permission =
  | 'USER_MANAGE'
  | 'CUSTOMER_READ'
  | 'CUSTOMER_MANAGE'
  | 'LEAD_READ'
  | 'LEAD_MANAGE'
  | 'CAMPAIGN_MANAGE'
  | 'CALL_MANAGE'
  | 'QUEUE_MANAGE'
  | 'SUPERVISOR_VIEW'
  | 'REPORT_VIEW'
  | 'DIALER_MANAGE'
  | 'DISPOSITION_MANAGE';
export type LeadStatus = 'NEW' | 'ASSIGNED' | 'CALLBACK' | 'INTERESTED' | 'NOT_INTERESTED' | 'DNC' | 'CLOSED';
export type LeadPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface UserSummary {
  id: number;
  username: string;
  email: string;
  role: Role;
}

export interface User extends UserSummary {
  active: boolean;
}

export interface UserPermissionSet {
  userId: number;
  username: string;
  role: Role;
  rolePermissions: Permission[];
  userPermissions: Permission[];
  effectivePermissions: Permission[];
}

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  mobile: string;
  alternateMobile?: string;
  email?: string;
  city?: string;
  state?: string;
  source?: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Campaign {
  id: number;
  campaignName: string;
  campaignType: string;
  active: boolean;
  startDate?: string;
  endDate?: string;
}

export interface Lead {
  leadId: number;
  customerId: number;
  campaignId: number;
  status: LeadStatus;
  priority: LeadPriority;
  assignedAgentId?: number;
  followupDate?: string;
  notes?: string;
}

export interface Dashboard {
  totalLeads: number;
  assignedLeads: number;
  todaysCalls: number;
  todaysFollowups: number;
}

export type CallStatus = 'INITIATED' | 'RINGING' | 'ANSWERED' | 'BUSY' | 'FAILED' | 'NO_ANSWER' | 'HANGUP';
export type AgentStateType = 'LOGIN' | 'READY' | 'PAUSED' | 'TALKING' | 'WRAPUP' | 'OFFLINE';

export interface TelephonyCall {
  id: number;
  leadId?: number;
  campaignId?: number;
  agentId?: number;
  phoneNumber: string;
  startTime?: string;
  answerTime?: string;
  endTime?: string;
  duration?: number;
  recordingFile?: string;
  callStatus: CallStatus;
  ariChannelId?: string;
}

export interface Recording {
  id: number;
  callId?: number;
  filePath: string;
  duration?: number;
  size?: number;
}

export interface AgentState {
  id: number;
  agentId: number;
  username: string;
  state: AgentStateType;
  startedAt: string;
  endedAt?: string;
  duration?: number;
}

export interface CallQueue {
  id: number;
  queueName: string;
  queueType?: string;
  campaignId?: number;
  active: boolean;
  agentCount: number;
}

export interface QueueSummary {
  queueId: number;
  queueName: string;
  agentCount: number;
  activeCalls: number;
  waitingCalls: number;
}

export interface SupervisorLive {
  activeCalls: TelephonyCall[];
  waitingCalls: number;
  agentStates: AgentState[];
  queueSummary: QueueSummary[];
}

export interface AgentReport {
  agentId: number;
  username: string;
  talkTime: number;
  pauseTime: number;
  waitTime: number;
  wrapTime: number;
}

export type DialerMode = 'PROGRESSIVE' | 'PREDICTIVE';
export type DistributionStrategy = 'ROUND_ROBIN' | 'LEAST_USED_AGENT' | 'PRIORITY_BASED' | 'SKILL_BASED';
export type CampaignDialerState = 'RUNNING' | 'PAUSED' | 'STOPPED';
export type DispositionCode = 'SALE' | 'CALLBACK' | 'NO_ANSWER' | 'BUSY' | 'VOICEMAIL' | 'DNC';

export interface DialerConfig {
  id: number;
  campaignId: number;
  mode: DialerMode;
  distributionStrategy: DistributionStrategy;
  state: CampaignDialerState;
  maxAttempts: number;
  retryDelayMinutes: number;
  safetyFactor: number;
  maxAbandonRate: number;
  dialRatio: number;
  startCron?: string;
  stopCron?: string;
}

export interface DialerTick {
  campaignId: number;
  mode: DialerMode;
  availableAgents: number;
  reservedAgents: number;
  selectedLeads: number;
  dialCount: number;
  dialRatio: number;
}

export interface AgentProductivity {
  agentId: number;
  username: string;
  calls: number;
  sales: number;
  talkTime: number;
  waitTime: number;
  conversionRatio: number;
}

export interface CampaignPerformance {
  campaignId: number;
  campaignName: string;
  attempts: number;
  connected: number;
  sales: number;
  connectionRatio: number;
  conversionRatio: number;
  abandonRate: number;
  averageHandlingTime: number;
}
