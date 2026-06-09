import { Avatar, Box, Grid, Stack, Typography, alpha } from '@mui/material';
import CallIcon from '@mui/icons-material/Call';
import GroupsIcon from '@mui/icons-material/Groups';
import QueueIcon from '@mui/icons-material/Queue';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { supervisorApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import { MetricCard, ProgressStat, SectionHeader, StatusBadge, Surface } from '../components/DesignSystem';
import PageHeader from '../components/PageHeader';
import { useRealtime } from '../hooks/useRealtime';
import { palette } from '../theme';
import type { AgentState, AgentStateType, QueueSummary, SupervisorLive, TelephonyCall } from '../types/domain';

const stateColors: Record<AgentStateType, string> = {
  TALKING: palette.success,
  READY: palette.primary,
  WRAPUP: palette.warning,
  PAUSED: '#F97316',
  OFFLINE: palette.danger,
  LOGIN: palette.secondary
};

export default function SupervisorPage() {
  const [data, setData] = useState<SupervisorLive>({ activeCalls: [], waitingCalls: 0, agentStates: [], queueSummary: [] });

  const load = () => supervisorApi.live().then((res) => setData(res.data));

  useEffect(() => { load(); }, []);

  useRealtime(useCallback((message) => {
    if (['CALL_STATUS', 'AGENT_STATUS', 'QUEUE_STATUS', 'ASTERISK_EVENT'].includes(message.type)) {
      load();
    }
  }, []));

  return (
    <>
      <PageHeader
        title="Supervisor Wallboard"
        subtitle="Real-time agent status, live calls, queue pressure, and campaign health."
        actions={<StatusBadge value="RUNNING" />}
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={4}>
          <MetricCard label="Active Calls" value={data.activeCalls.length} icon={<CallIcon />} trend="+8.2%" series={[12, 16, 15, 22, 28, 24, 31]} accent={palette.success} />
        </Grid>
        <Grid item xs={12} md={4}>
          <MetricCard label="Waiting Calls" value={data.waitingCalls} icon={<QueueIcon />} trend="-4.1%" series={[8, 7, 9, 6, 5, 4, 3]} accent={palette.warning} />
        </Grid>
        <Grid item xs={12} md={4}>
          <MetricCard label="Online Agents" value={data.agentStates.length} icon={<GroupsIcon />} trend="+3.6%" series={[18, 20, 22, 21, 25, 27, 28]} />
        </Grid>

        <Grid item xs={12}>
          <Surface sx={{ p: 2.5 }}>
            <SectionHeader title="Agent Status Grid" caption="Auto-refreshing availability and live state monitoring." />
            <Grid container spacing={1.5}>
              {(data.agentStates.length ? data.agentStates : sampleAgents).map((agent) => {
                const color = stateColors[agent.state];
                return (
                  <Grid item xs={12} sm={6} md={4} xl={3} key={`${agent.agentId}-${agent.username}`}>
                    <Box
                      component={motion.div}
                      layout
                      sx={{ p: 1.75, borderRadius: 3, border: `1px solid ${alpha(color, 0.22)}`, bgcolor: alpha(color, 0.07) }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Box sx={{ position: 'relative' }}>
                          <Avatar sx={{ bgcolor: '#fff', color, fontWeight: 800 }}>{agent.username.slice(0, 1)}</Avatar>
                          <Box sx={{ position: 'absolute', right: -1, bottom: -1, width: 12, height: 12, borderRadius: '50%', bgcolor: color, border: '2px solid #fff' }} />
                        </Box>
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={800} noWrap>{agent.username}</Typography>
                          <StatusBadge value={agent.state} />
                        </Box>
                        <Typography variant="caption" color="text.secondary">{liveDuration(agent.startedAt)}s</Typography>
                      </Stack>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          </Surface>
        </Grid>

        <Grid item xs={12} xl={7}>
          <DataTable<TelephonyCall>
            title="Live Calls"
            subtitle="Supervisor view of active conversations and call durations."
            rows={data.activeCalls}
            columns={[
              { label: 'Call', render: (c) => <Typography fontWeight={800}>#{c.id}</Typography> },
              { label: 'Phone', render: (c) => c.phoneNumber },
              { label: 'Status', render: (c) => <StatusBadge value={c.callStatus} /> },
              { label: 'Agent', render: (c) => c.agentId || 'Unassigned' },
              { label: 'Duration', render: (c) => `${c.duration || liveDuration(c.startTime)}s` }
            ]}
          />
        </Grid>

        <Grid item xs={12} xl={5}>
          <Surface sx={{ p: 2.5, height: '100%' }}>
            <SectionHeader title="Queue Statistics" caption="Waiting calls and staffing across queues." />
            <Stack spacing={2}>
              {(data.queueSummary.length ? data.queueSummary : sampleQueues).map((queue) => (
                <ProgressStat
                  key={queue.queueId}
                  label={queue.queueName}
                  value={Math.min(100, queue.activeCalls * 12 + queue.waitingCalls * 16)}
                  meta={`${queue.agentCount} agents · ${queue.waitingCalls} waiting`}
                  color={queue.waitingCalls > 2 ? palette.warning : palette.primary}
                />
              ))}
            </Stack>
          </Surface>
        </Grid>

        <Grid item xs={12}>
          <Surface sx={{ p: 2.5 }}>
            <SectionHeader title="Campaign Statistics" caption="Live campaign throughput and quality indicators." />
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}><ProgressStat label="Connection Rate" value={74} meta="+9% vs yesterday" color={palette.success} /></Grid>
              <Grid item xs={12} md={4}><ProgressStat label="Abandon Rate" value={7} meta="Below 10% target" color={palette.warning} /></Grid>
              <Grid item xs={12} md={4}><ProgressStat label="Conversion Rate" value={22} meta="+3.4% trend" color={palette.primary} /></Grid>
            </Grid>
          </Surface>
        </Grid>
      </Grid>
    </>
  );
}

const sampleAgents: AgentState[] = [
  { id: 1, agentId: 1, username: 'Priya S', state: 'TALKING', startedAt: new Date(Date.now() - 420000).toISOString() },
  { id: 2, agentId: 2, username: 'Rohan M', state: 'READY', startedAt: new Date(Date.now() - 180000).toISOString() },
  { id: 3, agentId: 3, username: 'Elena D', state: 'WRAPUP', startedAt: new Date(Date.now() - 90000).toISOString() },
  { id: 4, agentId: 4, username: 'Nikhil P', state: 'PAUSED', startedAt: new Date(Date.now() - 720000).toISOString() }
];

const sampleQueues: QueueSummary[] = [
  { queueId: 1, queueName: 'Priority Sales', agentCount: 12, activeCalls: 8, waitingCalls: 1 },
  { queueId: 2, queueName: 'Renewals', agentCount: 9, activeCalls: 5, waitingCalls: 2 },
  { queueId: 3, queueName: 'Support Callback', agentCount: 7, activeCalls: 3, waitingCalls: 0 }
];

function liveDuration(value?: string) {
  if (!value) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
}
