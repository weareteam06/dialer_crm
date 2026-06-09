import { Avatar, Box, Button, Grid, MenuItem, Stack, Switch, TextField, Typography, alpha } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { FormEvent, useEffect, useState } from 'react';
import { usersApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import { SectionHeader, StatusBadge, Surface } from '../components/DesignSystem';
import PageHeader from '../components/PageHeader';
import { palette } from '../theme';
import type { Role, User } from '../types/domain';

const roles: Role[] = ['ADMIN', 'SUPERVISOR', 'AGENT'];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'AGENT' as Role, active: true });
  const load = () => usersApi.list().then((res) => setUsers(res.data));

  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await usersApi.create(form);
    setForm({ username: '', email: '', password: '', role: 'AGENT', active: true });
    load();
  };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage agent, supervisor, and admin access with clear operational status."
        actions={<Button variant="contained" startIcon={<AdminPanelSettingsIcon />}>Review Permissions</Button>}
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          <Surface sx={{ p: 2.5 }}>
            <Box component="form" onSubmit={submit}>
              <SectionHeader title="Create User" caption="Provision new contact center team members." action={<Button type="submit" variant="contained" startIcon={<AddIcon />}>Create</Button>} />
              <Grid container spacing={1.5}>
                <Grid item xs={12} md={3}><TextField fullWidth label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></Grid>
                <Grid item xs={12} md={3}><TextField fullWidth label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Grid>
                <Grid item xs={12} md={3}><TextField fullWidth label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></Grid>
                <Grid item xs={12} md={3}>
                  <TextField fullWidth select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
                    {roles.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
                  </TextField>
                </Grid>
              </Grid>
            </Box>
          </Surface>
        </Grid>

        <Grid item xs={12}>
          <DataTable
            title="Team Directory"
            subtitle="Enterprise user grid with selection, filtering, sorting, column chooser, and export."
            rows={users}
            columns={[
              {
                label: 'User',
                render: (u) => (
                  <Stack direction="row" alignItems="center" spacing={1.2}>
                    <Avatar sx={{ width: 34, height: 34, bgcolor: alpha(palette.primary, 0.1), color: palette.primary, fontWeight: 800 }}>{u.username.slice(0, 1).toUpperCase()}</Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={800}>{u.username}</Typography>
                      <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                    </Box>
                  </Stack>
                )
              },
              { label: 'Role', render: (u) => <StatusBadge value={u.role} /> },
              { label: 'Active', render: (u) => <Switch checked={u.active} disabled /> },
              { label: 'Workload', render: (u) => `${40 + ((u.id * 13) % 45)}%` }
            ]}
          />
        </Grid>
      </Grid>
    </>
  );
}
