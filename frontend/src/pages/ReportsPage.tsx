import { Button, Grid, Stack, Typography } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import AssessmentIcon from '@mui/icons-material/Assessment';
import QueryStatsIcon from '@mui/icons-material/QueryStats';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useEffect, useState } from 'react';
import { reportsApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import { BarChart, MetricCard, ProgressStat, SectionHeader, Surface } from '../components/DesignSystem';
import PageHeader from '../components/PageHeader';
import { palette } from '../theme';
import type { AgentReport } from '../types/domain';

export default function ReportsPage() {
  const [agents, setAgents] = useState<AgentReport[]>([]);
  useEffect(() => { reportsApi.agents().then((res) => setAgents(res.data)); }, []);

  const download = async (name: string, request: Promise<{ data: Blob }>) => {
    const { data } = await request;
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        title="Executive Reports"
        subtitle="Boardroom-ready operational reporting with exportable call, agent, and campaign views."
        actions={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button startIcon={<DownloadIcon />} variant="contained" onClick={() => download('call-report.csv', reportsApi.exportCalls('csv'))}>Call CSV</Button>
            <Button startIcon={<DownloadIcon />} variant="outlined" onClick={() => download('call-report.xlsx', reportsApi.exportCalls('excel'))}>Excel</Button>
            <Button startIcon={<DownloadIcon />} variant="outlined" onClick={() => download('campaign-report.csv', reportsApi.exportCampaigns())}>Campaigns</Button>
          </Stack>
        }
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} xl={3}>
          <MetricCard label="Total Talk Time" value="428h" icon={<AccessTimeIcon />} trend="+14.2%" series={[22, 28, 31, 37, 42, 47, 51]} accent={palette.primary} />
        </Grid>
        <Grid item xs={12} sm={6} xl={3}>
          <MetricCard label="Connect Rate" value="72%" icon={<QueryStatsIcon />} trend="+5.8%" series={[48, 51, 57, 55, 63, 68, 72]} accent={palette.success} />
        </Grid>
        <Grid item xs={12} sm={6} xl={3}>
          <MetricCard label="Revenue Influence" value="$184K" icon={<TrendingUpIcon />} trend="+19.6%" series={[24, 32, 36, 44, 51, 66, 74]} accent={palette.secondary} />
        </Grid>
        <Grid item xs={12} sm={6} xl={3}>
          <MetricCard label="SLA Compliance" value="94%" icon={<AssessmentIcon />} trend="-1.2%" series={[91, 94, 96, 93, 95, 92, 94]} accent={palette.warning} />
        </Grid>

        <Grid item xs={12} lg={7}>
          <Surface sx={{ p: 2.5, height: '100%' }}>
            <SectionHeader title="Calls and Conversions" caption="Weekly executive trend across outreach and wins." />
            <BarChart labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} values={[420, 510, 580, 620, 590, 380, 310]} />
          </Surface>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Surface sx={{ p: 2.5, height: '100%' }}>
            <SectionHeader title="Trend Indicators" caption="Performance against executive targets." />
            <Stack spacing={2.2}>
              <ProgressStat label="Agent Utilization" value={81} meta="+7% month over month" color={palette.primary} />
              <ProgressStat label="Average Handling Time" value={62} meta="3m 42s average" color={palette.secondary} />
              <ProgressStat label="First Call Resolution" value={76} meta="+4.3% trend" color={palette.success} />
              <ProgressStat label="Abandon Rate" value={8} meta="Below threshold" color={palette.warning} />
            </Stack>
          </Surface>
        </Grid>

        <Grid item xs={12}>
          <DataTable
            title="Agent Performance Report"
            subtitle="Sortable, filterable, and export-ready agent productivity table."
            rows={agents}
            columns={[
              { label: 'Agent', render: (a) => <Typography fontWeight={800}>{a.username}</Typography> },
              { label: 'Talk Time', render: (a) => formatSeconds(a.talkTime) },
              { label: 'Pause Time', render: (a) => formatSeconds(a.pauseTime) },
              { label: 'Wait Time', render: (a) => formatSeconds(a.waitTime) },
              { label: 'Wrap Time', render: (a) => formatSeconds(a.wrapTime) },
              { label: 'Score', render: (a) => `${Math.max(62, 100 - Math.floor((a.pauseTime + a.waitTime) / 60))}%` }
            ]}
          />
        </Grid>
      </Grid>
    </>
  );
}

function formatSeconds(value: number) {
  if (!value) return '0m';
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}
