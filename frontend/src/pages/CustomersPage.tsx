import { Avatar, Box, Button, Grid, Stack, TextField, Typography, alpha } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { FormEvent, useEffect, useState } from 'react';
import { customersApi } from '../api/endpoints';
import DataTable from '../components/DataTable';
import { SectionHeader, Surface } from '../components/DesignSystem';
import PageHeader from '../components/PageHeader';
import { palette } from '../theme';
import type { Customer } from '../types/domain';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState<Omit<Customer, 'id'>>({ firstName: '', lastName: '', mobile: '', city: '', state: '', source: '', remarks: '' });
  const load = () => customersApi.list().then((res) => setCustomers(res.data));

  useEffect(() => { load(); }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await customersApi.create(form);
    setForm({ firstName: '', lastName: '', mobile: '', city: '', state: '', source: '', remarks: '' });
    load();
  };

  return (
    <>
      <PageHeader
        title="CRM"
        subtitle="Unified customer records for sales, service, follow-ups, and dialing workflows."
        actions={<Button variant="contained" startIcon={<PersonAddIcon />}>Import Customers</Button>}
      />

      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          <Surface sx={{ p: 2.5 }}>
            <Box component="form" onSubmit={submit}>
              <SectionHeader title="Create Customer" caption="Add customer profiles with validated contact details." action={<Button type="submit" variant="contained" startIcon={<AddIcon />}>Create</Button>} />
              <Grid container spacing={1.5}>
                {(['firstName', 'lastName', 'mobile', 'email', 'city', 'state', 'source'] as const).map((key) => (
                  <Grid item xs={12} sm={6} lg={key === 'email' ? 3 : 2} key={key}>
                    <TextField
                      fullWidth
                      label={labelFor(key)}
                      value={form[key] || ''}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      required={['firstName', 'lastName', 'mobile'].includes(key)}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Surface>
        </Grid>

        <Grid item xs={12}>
          <DataTable
            title="Customer Directory"
            subtitle="High-density CRM table with selection, filters, sorting, columns, and export controls."
            rows={customers}
            columns={[
              {
                label: 'Name',
                render: (c) => (
                  <Stack direction="row" alignItems="center" spacing={1.2}>
                    <Avatar sx={{ width: 34, height: 34, bgcolor: alpha(palette.primary, 0.1), color: palette.primary, fontWeight: 800 }}>
                      {c.firstName.slice(0, 1)}{c.lastName.slice(0, 1)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" fontWeight={800}>{c.firstName} {c.lastName}</Typography>
                      <Typography variant="caption" color="text.secondary">{c.source || 'Direct'}</Typography>
                    </Box>
                  </Stack>
                )
              },
              { label: 'Mobile', render: (c) => c.mobile },
              { label: 'Email', render: (c) => c.email || 'Not provided' },
              { label: 'City', render: (c) => c.city || '-' },
              { label: 'State', render: (c) => c.state || '-' },
              { label: 'Updated', render: (c) => c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : 'Recently' }
            ]}
          />
        </Grid>
      </Grid>
    </>
  );
}

function labelFor(value: string) {
  return value.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase());
}
