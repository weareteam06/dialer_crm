import { Box, Button, Grid, LinearProgress, MenuItem, Stack, Step, StepLabel, Stepper, Switch, TextField, Typography, alpha } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import StopIcon from '@mui/icons-material/Stop';
import { FormEvent, useEffect, useState } from 'react';
import { campaignsApi } from '../api/endpoints';
import { SectionHeader, StatusBadge, Surface } from '../components/DesignSystem';
import PageHeader from '../components/PageHeader';
import { palette } from '../theme';
import type { Campaign } from '../types/domain';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [form, setForm] = useState<Omit<Campaign, 'id'>>({ campaignName: '', campaignType: 'Outbound', active: true, startDate: '', endDate: '' });
  const load = () => campaignsApi.list().then((res) => setCampaigns(res.data));

  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await campaignsApi.create(form);
    setForm({ campaignName: '', campaignType: 'Outbound', active: true, startDate: '', endDate: '' });
    load();
  };

  return (
    <>
      <PageHeader
        title="Campaigns"
        subtitle="Plan, launch, and monitor outbound motions with production-ready campaign controls."
        actions={<Button variant="contained" startIcon={<AddIcon />}>New Campaign</Button>}
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={4}>
          <Surface sx={{ p: 2.5, height: '100%' }}>
            <Box component="form" onSubmit={submit}>
              <SectionHeader title="Campaign Wizard" caption="A compact multi-step setup for outbound teams." />
              <Stepper activeStep={1} alternativeLabel sx={{ mb: 2.5 }}>
                {['Audience', 'Dialing', 'Launch'].map((label) => (
                  <Step key={label}><StepLabel>{label}</StepLabel></Step>
                ))}
              </Stepper>
              <Stack spacing={1.5}>
                <TextField label="Campaign Name" value={form.campaignName} onChange={(e) => setForm({ ...form, campaignName: e.target.value })} required />
                <TextField select label="Type" value={form.campaignType} onChange={(e) => setForm({ ...form, campaignType: e.target.value })}>
                  {['Outbound', 'Inbound', 'Blended'].map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}
                </TextField>
                <Stack direction="row" spacing={1.5}>
                  <TextField fullWidth type="date" label="Start" InputLabelProps={{ shrink: true }} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                  <TextField fullWidth type="date" label="End" InputLabelProps={{ shrink: true }} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                </Stack>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="body2" fontWeight={800}>Active on create</Typography>
                  <Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                </Stack>
                <Button type="submit" variant="contained" startIcon={<AddIcon />}>Create Campaign</Button>
              </Stack>
            </Box>
          </Surface>
        </Grid>

        <Grid item xs={12} lg={8}>
          <Grid container spacing={2}>
            {campaigns.map((campaign, index) => {
              const progress = [82, 64, 47, 91, 58][index % 5];
              const calls = [1428, 914, 688, 2201, 771][index % 5];
              const conversion = [18, 12, 9, 23, 15][index % 5];
              return (
                <Grid item xs={12} md={6} key={campaign.id}>
                  <Surface sx={{ p: 2.5, height: '100%' }}>
                    <Stack spacing={2}>
                      <Stack direction="row" justifyContent="space-between" alignItems="start" spacing={2}>
                        <Box>
                          <Typography variant="h6">{campaign.campaignName}</Typography>
                          <Typography variant="body2" color="text.secondary">{campaign.campaignType} campaign</Typography>
                        </Box>
                        <StatusBadge value={campaign.active ? 'RUNNING' : 'STOPPED'} />
                      </Stack>
                      <Box>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                          <Typography variant="body2" fontWeight={800}>Daily progress</Typography>
                          <Typography variant="body2" color="text.secondary">{progress}%</Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={progress}
                          sx={{ height: 10, borderRadius: 999, bgcolor: alpha(palette.primary, 0.1), '& .MuiLinearProgress-bar': { borderRadius: 999 } }}
                        />
                      </Box>
                      <Grid container spacing={1.5}>
                        <Grid item xs={6}>
                          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC' }}>
                            <Typography variant="caption" color="text.secondary">Calls Made</Typography>
                            <Typography variant="h6">{calls.toLocaleString()}</Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={6}>
                          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#F8FAFC' }}>
                            <Typography variant="caption" color="text.secondary">Conversion</Typography>
                            <Typography variant="h6">{conversion}%</Typography>
                          </Box>
                        </Grid>
                      </Grid>
                      <Stack direction="row" spacing={1}>
                        <Button fullWidth variant="contained" startIcon={<PlayArrowIcon />}>Start</Button>
                        <Button fullWidth variant="outlined" startIcon={<PauseIcon />}>Pause</Button>
                        <Button fullWidth variant="outlined" color="error" startIcon={<StopIcon />}>Stop</Button>
                      </Stack>
                    </Stack>
                  </Surface>
                </Grid>
              );
            })}
          </Grid>
        </Grid>
      </Grid>
    </>
  );
}
