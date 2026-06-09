import { Alert, Box, Button, Grid, Paper, Stack, TextField, Typography, alpha } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import BoltIcon from '@mui/icons-material/Bolt';
import ShieldIcon from '@mui/icons-material/Shield';
import QueryStatsIcon from '@mui/icons-material/QueryStats';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints';
import { useAuthStore } from '../store/authStore';
import { palette } from '../theme';

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@12345');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      const { data } = await authApi.login(username, password);
      setAuth(data.accessToken, data.refreshToken, data.user);
      navigate('/');
    } catch {
      setError('Invalid credentials');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: palette.background, p: 2, display: 'grid', placeItems: 'center' }}>
      <Grid container spacing={0} sx={{ maxWidth: 1080, borderRadius: 4, overflow: 'hidden', boxShadow: '0 24px 70px rgba(15,23,42,0.12)' }}>
        <Grid item xs={12} md={6}>
          <Paper component="form" onSubmit={submit} square elevation={0} sx={{ minHeight: 620, p: { xs: 3, md: 6 }, display: 'flex', alignItems: 'center' }}>
            <Stack spacing={2.2} sx={{ width: '100%', maxWidth: 420 }}>
              <Box sx={{ width: 46, height: 46, borderRadius: 3, display: 'grid', placeItems: 'center', color: '#fff', background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})` }}>
                <BoltIcon />
              </Box>
              <Box>
                <Typography variant="h4">Sign in to Contact Center CRM</Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>A fast, secure workspace for agents, supervisors, and revenue teams.</Typography>
              </Box>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField label="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
              <TextField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <Button type="submit" variant="contained" startIcon={<LoginIcon />} size="large">Login</Button>
            </Stack>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Box sx={{ minHeight: 620, p: { xs: 3, md: 6 }, color: palette.text, background: `linear-gradient(135deg, ${alpha(palette.primary, 0.14)}, ${alpha(palette.secondary, 0.12)}), #fff` }}>
            <Stack justifyContent="center" spacing={2.5} sx={{ height: '100%' }}>
              <Typography variant="h3">Enterprise-grade calling, CRM, and reporting in one console.</Typography>
              {[
                [<SupportAgentIcon />, 'Agent-first dialer workflows'],
                [<QueryStatsIcon />, 'Supervisor wallboards and executive reports'],
                [<ShieldIcon />, 'Role-based access and secure sessions']
              ].map(([icon, text]) => (
                <Stack key={String(text)} direction="row" spacing={1.5} alignItems="center">
                  <Box sx={{ width: 44, height: 44, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: '#fff', color: palette.primary }}>
                    {icon}
                  </Box>
                  <Typography fontWeight={800}>{text}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
