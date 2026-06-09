import { Button, Grid, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import StopIcon from '@mui/icons-material/Stop';
import BoltIcon from '@mui/icons-material/Bolt';
import SaveIcon from '@mui/icons-material/Save';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { campaignsApi, dialerApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import PageHeader from '../components/PageHeader';
import { useRealtime } from '../hooks/useRealtime';
import type { Campaign, DialerConfig, DialerMode, DialerTick, DistributionStrategy } from '../types/domain';

const modes: DialerMode[] = ['PROGRESSIVE', 'PREDICTIVE'];
const strategies: DistributionStrategy[] = ['ROUND_ROBIN', 'LEAST_USED_AGENT', 'PRIORITY_BASED', 'SKILL_BASED'];

export default function DialerEnginePage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [configs, setConfigs] = useState<DialerConfig[]>([]);
  const [tick, setTick] = useState<DialerTick | null>(null);
  const [form, setForm] = useState({
    campaignId: 0,
    mode: 'PROGRESSIVE' as DialerMode,
    distributionStrategy: 'ROUND_ROBIN' as DistributionStrategy,
    maxAttempts: 3,
    retryDelayMinutes: 60,
    safetyFactor: 0.85,
    maxAbandonRate: 0.03,
    startCron: '',
    stopCron: ''
  });

  const load = () => Promise.all([
    campaignsApi.list().then((res) => setCampaigns(res.data)).catch(() => undefined),
    dialerApi.campaigns().then((res) => setConfigs(res.data))
  ]);

  useEffect(() => { load(); }, []);

  useRealtime(useCallback((message) => {
    if (message.type === 'DIALER_TICK') setTick(message.payload as DialerTick);
    if (message.type === 'DIALER_STATE') load();
  }, []));

  const save = async (event: FormEvent) => {
    event.preventDefault();
    await dialerApi.saveConfig({ ...form, startCron: form.startCron || undefined, stopCron: form.stopCron || undefined });
    load();
  };

  const action = async (campaignId: number, fn: (id: number) => Promise<unknown>) => {
    await fn(campaignId);
    load();
  };

  return (
    <>
      <PageHeader title="Outbound Dialer Engine" />
      <Paper component="form" onSubmit={save} variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField fullWidth select label="Campaign" value={form.campaignId} onChange={(e) => setForm({ ...form, campaignId: Number(e.target.value) })} required>
              <MenuItem value={0} disabled>Select Campaign</MenuItem>
              {campaigns.map((campaign) => <MenuItem key={campaign.id} value={campaign.id}>{campaign.campaignName}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField fullWidth select label="Mode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as DialerMode })}>
              {modes.map((mode) => <MenuItem key={mode} value={mode}>{mode}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField fullWidth select label="Distribution" value={form.distributionStrategy} onChange={(e) => setForm({ ...form, distributionStrategy: e.target.value as DistributionStrategy })}>
              {strategies.map((strategy) => <MenuItem key={strategy} value={strategy}>{strategy}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={1}>
            <TextField fullWidth type="number" label="Attempts" value={form.maxAttempts} onChange={(e) => setForm({ ...form, maxAttempts: Number(e.target.value) })} />
          </Grid>
          <Grid item xs={6} md={1}>
            <TextField fullWidth type="number" label="Retry Min" value={form.retryDelayMinutes} onChange={(e) => setForm({ ...form, retryDelayMinutes: Number(e.target.value) })} />
          </Grid>
          <Grid item xs={6} md={1}>
            <TextField fullWidth type="number" label="Safety" value={form.safetyFactor} onChange={(e) => setForm({ ...form, safetyFactor: Number(e.target.value) })} />
          </Grid>
          <Grid item xs={6} md={1}>
            <TextField fullWidth type="number" label="Abandon" value={form.maxAbandonRate} onChange={(e) => setForm({ ...form, maxAbandonRate: Number(e.target.value) })} />
          </Grid>
          <Grid item xs={12} md={1}>
            <Button fullWidth type="submit" variant="contained" startIcon={<SaveIcon />}>Save</Button>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="Start Cron" value={form.startCron} onChange={(e) => setForm({ ...form, startCron: e.target.value })} />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="Stop Cron" value={form.stopCron} onChange={(e) => setForm({ ...form, stopCron: e.target.value })} />
          </Grid>
        </Grid>
      </Paper>
      {tick && (
        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Typography variant="body2" color="text.secondary">Last Tick</Typography>
          <Typography variant="h6">Campaign {tick.campaignId}: {tick.dialCount} dials, {tick.availableAgents} available agents, ratio {tick.dialRatio.toFixed(2)}</Typography>
        </Paper>
      )}
      <DataTable rows={configs} columns={[
        { label: 'Campaign', render: (c) => campaigns.find((campaign) => campaign.id === c.campaignId)?.campaignName || c.campaignId },
        { label: 'Mode', render: (c) => c.mode },
        { label: 'Distribution', render: (c) => c.distributionStrategy },
        { label: 'State', render: (c) => c.state },
        { label: 'Dial Ratio', render: (c) => c.dialRatio.toFixed(2) },
        { label: 'Actions', render: (c) => (
          <Stack direction="row" spacing={1}>
            <Button size="small" startIcon={<PlayArrowIcon />} onClick={() => action(c.campaignId, dialerApi.start)}>Start</Button>
            <Button size="small" startIcon={<PauseIcon />} onClick={() => action(c.campaignId, dialerApi.pause)}>Pause</Button>
            <Button size="small" startIcon={<PlayArrowIcon />} onClick={() => action(c.campaignId, dialerApi.resume)}>Resume</Button>
            <Button size="small" startIcon={<StopIcon />} onClick={() => action(c.campaignId, dialerApi.stop)}>Stop</Button>
            <Button size="small" startIcon={<BoltIcon />} onClick={() => dialerApi.tick(c.campaignId).then((res) => setTick(res.data))}>Tick</Button>
          </Stack>
        ) }
      ]} />
    </>
  );
}
