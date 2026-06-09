import { Button, Checkbox, FormControlLabel, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { useEffect, useState } from 'react';
import { rbacApi, usersApi } from '../api/endpoints';
import PageHeader from '../components/PageHeader';
import type { Permission, User, UserPermissionSet } from '../types/domain';

const permissions: Permission[] = [
  'USER_MANAGE',
  'CUSTOMER_READ',
  'CUSTOMER_MANAGE',
  'LEAD_READ',
  'LEAD_MANAGE',
  'CAMPAIGN_MANAGE',
  'CALL_MANAGE',
  'QUEUE_MANAGE',
  'SUPERVISOR_VIEW',
  'REPORT_VIEW',
  'DIALER_MANAGE',
  'DISPOSITION_MANAGE'
];

export default function RbacPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState(0);
  const [permissionSet, setPermissionSet] = useState<UserPermissionSet | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<Permission[]>([]);

  useEffect(() => {
    usersApi.list().then((res) => setUsers(res.data));
  }, []);

  const loadPermissions = (userId: number) => {
    setSelectedUserId(userId);
    if (!userId) {
      setPermissionSet(null);
      setSelectedPermissions([]);
      return;
    }
    rbacApi.getUserPermissions(userId).then((res) => {
      setPermissionSet(res.data);
      setSelectedPermissions(res.data.userPermissions);
    });
  };

  const toggle = (permission: Permission) => {
    setSelectedPermissions((current) =>
      current.includes(permission) ? current.filter((item) => item !== permission) : [...current, permission]
    );
  };

  const save = async () => {
    if (!selectedUserId) return;
    const { data } = await rbacApi.updateUserPermissions(selectedUserId, selectedPermissions);
    setPermissionSet(data);
    setSelectedPermissions(data.userPermissions);
  };

  return (
    <>
      <PageHeader title="User Based RBAC" actions={<Button startIcon={<SaveIcon />} variant="contained" disabled={!selectedUserId} onClick={save}>Save</Button>} />
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack spacing={2}>
          <TextField select label="User" value={selectedUserId} onChange={(e) => loadPermissions(Number(e.target.value))}>
            <MenuItem value={0}>Select User</MenuItem>
            {users.map((user) => <MenuItem key={user.id} value={user.id}>{user.username} - {user.role}</MenuItem>)}
          </TextField>
          {permissionSet && (
            <Typography variant="body2" color="text.secondary">
              Role grants {permissionSet.rolePermissions.length} permissions. User grants add {permissionSet.userPermissions.length} permissions.
            </Typography>
          )}
        </Stack>
      </Paper>
      {permissionSet && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            {permissions.map((permission) => (
              <FormControlLabel
                key={permission}
                sx={{ minWidth: 230 }}
                control={<Checkbox checked={selectedPermissions.includes(permission)} onChange={() => toggle(permission)} />}
                label={`${permission}${permissionSet.rolePermissions.includes(permission) ? ' (role)' : ''}`}
              />
            ))}
          </Stack>
        </Paper>
      )}
    </>
  );
}
