import { Button, MenuItem, Paper, Stack, Switch, TextField } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { FormEvent, useEffect, useState } from 'react';
import { campaignsApi, queuesApi, usersApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import PageHeader from '../components/PageHeader';
import type { CallQueue, Campaign, User } from '../types/domain';

export default function QueuesPage() {
  const [queues, setQueues] = useState<CallQueue[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [agentId, setAgentId] = useState(0);
  const [form, setForm] = useState({ queueName: '', queueType: 'Outbound', campaignId: undefined as number | undefined, active: true });

  const load = () => Promise.all([
    queuesApi.list().then((res) => setQueues(res.data)),
    campaignsApi.list().then((res) => setCampaigns(res.data)).catch(() => undefined),
    usersApi.list().then((res) => setUsers(res.data)).catch(() => undefined)
  ]);

  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await queuesApi.create(form);
    setForm({ queueName: '', queueType: 'Outbound', campaignId: undefined, active: true });
    load();
  };

  return (
    <>
      <PageHeader title="Queue Management" />
      <Paper component="form" onSubmit={submit} variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5} alignItems="center">
          <TextField label="Queue Name" value={form.queueName} onChange={(e) => setForm({ ...form, queueName: e.target.value })} required />
          <TextField select label="Type" value={form.queueType} onChange={(e) => setForm({ ...form, queueType: e.target.value })}>
            {['Outbound', 'Inbound', 'Blended'].map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}
          </TextField>
          <TextField select label="Campaign" value={form.campaignId || 0} onChange={(e) => setForm({ ...form, campaignId: Number(e.target.value) || undefined })}>
            <MenuItem value={0}>None</MenuItem>
            {campaigns.map((campaign) => <MenuItem key={campaign.id} value={campaign.id}>{campaign.campaignName}</MenuItem>)}
          </TextField>
          <Switch checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          <Button type="submit" variant="contained" startIcon={<AddIcon />}>Create</Button>
        </Stack>
      </Paper>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <TextField select label="Agent" value={agentId} onChange={(e) => setAgentId(Number(e.target.value))}>
            <MenuItem value={0}>Select Agent</MenuItem>
            {users.filter((u) => u.role === 'AGENT').map((user) => <MenuItem key={user.id} value={user.id}>{user.username}</MenuItem>)}
          </TextField>
          <Button startIcon={<PersonAddIcon />} variant="outlined" disabled={!agentId || queues.length === 0} onClick={() => queuesApi.assignAgent(queues[0].id, agentId).then(load)}>
            Assign To First Queue
          </Button>
        </Stack>
      </Paper>
      <DataTable rows={queues} columns={[
        { label: 'Queue', render: (q) => q.queueName },
        { label: 'Type', render: (q) => q.queueType },
        { label: 'Campaign', render: (q) => campaigns.find((c) => c.id === q.campaignId)?.campaignName || '' },
        { label: 'Agents', render: (q) => q.agentCount },
        { label: 'Active', render: (q) => <Switch checked={q.active} disabled /> }
      ]} />
    </>
  );
}
