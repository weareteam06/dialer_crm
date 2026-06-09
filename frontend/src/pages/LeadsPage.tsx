import { Box, Button, Drawer, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TuneIcon from '@mui/icons-material/Tune';
import SendIcon from '@mui/icons-material/Send';
import { FormEvent, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { campaignsApi, customersApi, leadsApi, usersApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import { SectionHeader, StatusBadge, Surface } from '../components/DesignSystem';
import PageHeader from '../components/PageHeader';
import { palette } from '../theme';
import type { Campaign, Customer, Lead, LeadPriority, LeadStatus, User } from '../types/domain';

const statuses: LeadStatus[] = ['NEW', 'ASSIGNED', 'CALLBACK', 'INTERESTED', 'NOT_INTERESTED', 'DNC', 'CLOSED'];
const priorities: LeadPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [form, setForm] = useState<Omit<Lead, 'leadId'>>({ customerId: 0, campaignId: 0, status: 'NEW', priority: 'MEDIUM', notes: '' });

  const load = () => Promise.all([
    leadsApi.list().then((res) => setLeads(res.data)),
    customersApi.list().then((res) => setCustomers(res.data)),
    campaignsApi.list().then((res) => setCampaigns(res.data)).catch(() => setCampaigns([])),
    usersApi.list().then((res) => setUsers(res.data)).catch(() => setUsers([]))
  ]);

  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await leadsApi.create({ ...form, assignedAgentId: form.assignedAgentId || undefined });
    setForm({ customerId: 0, campaignId: 0, status: 'NEW', priority: 'MEDIUM', notes: '' });
    load();
  };

  const customerName = (lead: Lead) => {
    const customer = customers.find((c) => c.id === lead.customerId);
    return customer ? `${customer.firstName} ${customer.lastName}` : `Customer ${lead.customerId}`;
  };

  return (
    <>
      <PageHeader
        title="Lead Management"
        subtitle="Prioritize, assign, filter, and open every lead without breaking agent flow."
        actions={<Button variant="contained" startIcon={<SendIcon />}>Bulk Assign</Button>}
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          <Surface sx={{ p: 2.5 }} className="tw-create-lead">
            <Box component="form" onSubmit={submit}>
              <SectionHeader title="Create Lead" caption="Fast intake for agents and campaign managers." action={<Button type="submit" variant="contained" startIcon={<AddIcon />}>Create</Button>} />
              <Grid container spacing={1.5}>
                <Grid item xs={12} md={3}>
                  <TextField fullWidth select label="Customer" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: Number(e.target.value) })} required>
                    <MenuItem value={0} disabled>Select customer</MenuItem>
                    {customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.firstName} {c.lastName} - {c.mobile}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField fullWidth select label="Campaign" value={form.campaignId} onChange={(e) => setForm({ ...form, campaignId: Number(e.target.value) })} required>
                    <MenuItem value={0} disabled>Select campaign</MenuItem>
                    {campaigns.map((c) => <MenuItem key={c.id} value={c.id}>{c.campaignName}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <TextField fullWidth select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}>
                    {statuses.map((status) => <MenuItem key={status} value={status}>{status.split('_').join(' ')}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6} md={2}>
                  <TextField fullWidth select label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as LeadPriority })}>
                    {priorities.map((priority) => <MenuItem key={priority} value={priority}>{priority}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={2}>
                  <TextField fullWidth select label="Agent" value={form.assignedAgentId || 0} onChange={(e) => setForm({ ...form, assignedAgentId: Number(e.target.value) || undefined })}>
                    <MenuItem value={0}>Unassigned</MenuItem>
                    {users.filter((u) => u.role === 'AGENT').map((u) => <MenuItem key={u.id} value={u.id}>{u.username}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={3}>
                  <TextField fullWidth type="datetime-local" label="Followup" InputLabelProps={{ shrink: true }} onChange={(e) => setForm({ ...form, followupDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })} />
                </Grid>
                <Grid item xs={12} md={9}>
                  <TextField fullWidth label="Notes" value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </Grid>
              </Grid>
            </Box>
          </Surface>
        </Grid>

        <Grid item xs={12}>
          <DataTable
            title="Lead Pipeline"
            subtitle="Sticky header, row hover states, advanced filters, column chooser, export, and slide-over details."
            rows={leads}
            onRowClick={setSelected}
            columns={[
              { label: 'Lead ID', render: (l) => <Typography fontWeight={800}>#{l.leadId}</Typography> },
              { label: 'Customer', render: (l) => customerName(l) },
              { label: 'Campaign', render: (l) => campaigns.find((c) => c.id === l.campaignId)?.campaignName || l.campaignId },
              { label: 'Status', render: (l) => <StatusBadge value={l.status} /> },
              { label: 'Priority', render: (l) => <StatusBadge value={l.priority} /> },
              { label: 'Agent', render: (l) => users.find((u) => u.id === l.assignedAgentId)?.username || 'Unassigned' },
              { label: 'Followup', render: (l) => l.followupDate ? new Date(l.followupDate).toLocaleString() : 'Not scheduled' },
              { label: 'Actions', render: () => <Button size="small" startIcon={<TuneIcon />}>Open</Button>, width: 120 }
            ]}
          />
        </Grid>
      </Grid>

      <Drawer anchor="right" open={Boolean(selected)} onClose={() => setSelected(null)} PaperProps={{ sx: { width: { xs: '100%', sm: 460 }, p: 3, bgcolor: palette.background } }}>
        {selected && (
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h5">Lead #{selected.leadId}</Typography>
              <Typography color="text.secondary">{customerName(selected)}</Typography>
            </Box>
            <Surface sx={{ p: 2 }}>
              <Stack spacing={1.5}>
                <SectionHeader title="Lead Summary" />
                <Detail label="Status" value={<StatusBadge value={selected.status} />} />
                <Detail label="Priority" value={<StatusBadge value={selected.priority} />} />
                <Detail label="Campaign" value={campaigns.find((c) => c.id === selected.campaignId)?.campaignName || selected.campaignId} />
                <Detail label="Owner" value={users.find((u) => u.id === selected.assignedAgentId)?.username || 'Unassigned'} />
                <Detail label="Followup" value={selected.followupDate ? new Date(selected.followupDate).toLocaleString() : 'Not scheduled'} />
              </Stack>
            </Surface>
            <Surface sx={{ p: 2 }}>
              <Typography variant="h6">Call Notes</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{selected.notes || 'No notes captured yet.'}</Typography>
            </Surface>
            <Button variant="contained" startIcon={<SendIcon />}>Start Dialing</Button>
          </Stack>
        )}
      </Drawer>
    </>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ borderBottom: `1px solid ${palette.border}`, pb: 1 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography component="div" variant="body2" fontWeight={800}>{value}</Typography>
    </Stack>
  );
}
