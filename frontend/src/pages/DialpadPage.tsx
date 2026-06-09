import { Alert, Avatar, Box, Button, Grid, IconButton, Stack, TextField, Typography, alpha } from '@mui/material';
import BackspaceIcon from '@mui/icons-material/Backspace';
import CallIcon from '@mui/icons-material/Call';
import CallEndIcon from '@mui/icons-material/CallEnd';
import PauseIcon from '@mui/icons-material/Pause';
import MicOffIcon from '@mui/icons-material/MicOff';
import SwapCallsIcon from '@mui/icons-material/SwapCalls';
import PhonePausedIcon from '@mui/icons-material/PhonePaused';
import NotesIcon from '@mui/icons-material/Notes';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { callApi } from '../api/endpoints';
import { SectionHeader, StatusBadge, Surface } from '../components/DesignSystem';
import PageHeader from '../components/PageHeader';
import { palette } from '../theme';

const keys = ['1','2','3','4','5','6','7','8','9','*','0','#'];
const timeline = [
  ['Lead assigned', '10:12 AM'],
  ['First attempt - no answer', '10:18 AM'],
  ['Callback requested', 'Yesterday'],
  ['Email sent', 'May 31']
];

export default function DialpadPage() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [callStartedAt, setCallStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (callStartedAt) setElapsed(Math.floor((Date.now() - callStartedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [callStartedAt]);

  const dial = async () => {
    setError('');
    setResult('');
    try {
      const { data } = await callApi.manual(phoneNumber);
      setResult(`${data.callId} - ${data.status}`);
      setCallStartedAt(Date.now());
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError('Your session expired. Please sign in again.');
          return;
        }
        if (err.response?.status === 403) {
          setError('You do not have permission to place manual calls.');
          return;
        }
        setError(err.response?.data?.message || 'Unable to start the call. Check the telephony service and try again.');
        return;
      }
      setError('Unable to start the call. Please try again.');
    }
  };

  const hangup = () => {
    setCallStartedAt(null);
    setElapsed(0);
  };

  const duration = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;

  return (
    <>
      <PageHeader
        title="Agent Dialer"
        subtitle="A focused calling console for customer context, controls, notes, and call history."
        actions={<StatusBadge value={callStartedAt ? 'TALKING' : 'READY'} />}
      />

      {result && <Alert severity="success" sx={{ mb: 2 }}>{result}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          <Surface sx={{ p: 2, background: `linear-gradient(135deg, ${alpha(palette.primary, 0.09)}, ${alpha(palette.secondary, 0.08)}), #fff` }}>
            <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'start', md: 'center' }} justifyContent="space-between" spacing={2}>
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={800}>CURRENT CAMPAIGN</Typography>
                <Typography variant="h5">Premium Upgrade - West Region</Typography>
              </Box>
              <Stack direction="row" spacing={1.5}>
                <StatusBadge value="RUNNING" />
                <Typography variant="body2" fontWeight={800}>Dial ratio 1.8x</Typography>
              </Stack>
            </Stack>
          </Surface>
        </Grid>

        <Grid item xs={12} lg={3.5}>
          <Surface sx={{ p: 2.5, height: '100%' }}>
            <SectionHeader title="Customer Information" caption="High-signal context for the active lead." />
            <Stack alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
              <Avatar sx={{ width: 72, height: 72, bgcolor: alpha(palette.primary, 0.12), color: palette.primary, fontSize: 28, fontWeight: 800 }}>AK</Avatar>
              <Box textAlign="center">
                <Typography variant="h6">Amit Kapoor</Typography>
                <Typography color="text.secondary">{phoneNumber || '+91 98765 43210'}</Typography>
              </Box>
            </Stack>
            {[
              ['Lead Score', '86 / 100'],
              ['City', 'Mumbai'],
              ['Product', 'Premium Credit Card'],
              ['Last Outcome', 'Callback requested'],
              ['Owner', 'Priya S']
            ].map(([label, value]) => (
              <Stack key={label} direction="row" justifyContent="space-between" sx={{ py: 1.2, borderBottom: `1px solid ${palette.border}` }}>
                <Typography variant="body2" color="text.secondary">{label}</Typography>
                <Typography variant="body2" fontWeight={800}>{value}</Typography>
              </Stack>
            ))}
          </Surface>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Surface sx={{ p: 3, height: '100%', textAlign: 'center' }}>
            <Stack alignItems="center" spacing={2.5}>
              <Box>
                <Box
                  component={motion.div}
                  animate={{ scale: callStartedAt ? [1, 1.08, 1] : 1, opacity: callStartedAt ? [0.65, 1, 0.65] : 1 }}
                  transition={{ repeat: callStartedAt ? Infinity : 0, duration: 1.8 }}
                  sx={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    bgcolor: callStartedAt ? palette.success : palette.primary,
                    mx: 'auto',
                    mb: 1
                  }}
                />
                <Typography variant="caption" color="text.secondary" fontWeight={800}>CALL STATUS</Typography>
                <Typography variant="h3">{callStartedAt ? duration : 'Ready'}</Typography>
              </Box>

              <TextField label="Phone Number" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} sx={{ width: '100%', maxWidth: 360 }} />
              <Box className="dialpad-grid" sx={{ width: '100%' }}>
                {keys.map((key) => (
                  <Button key={key} variant="outlined" sx={{ minHeight: 58, fontSize: 22, fontWeight: 800 }} onClick={() => setPhoneNumber((value) => value + key)}>
                    {key}
                  </Button>
                ))}
              </Box>

              <Stack direction="row" flexWrap="wrap" justifyContent="center" gap={1.5}>
                <Control label="Call" color={palette.success} icon={<CallIcon />} disabled={!phoneNumber} onClick={dial} />
                <Control label="Hangup" color={palette.danger} icon={<CallEndIcon />} onClick={hangup} />
                <Control label="Hold" color={palette.warning} icon={<PhonePausedIcon />} />
                <Control label="Mute" color={palette.muted} icon={<MicOffIcon />} />
                <Control label="Transfer" color={palette.secondary} icon={<SwapCallsIcon />} />
              </Stack>

              <Button startIcon={<BackspaceIcon />} onClick={() => setPhoneNumber((value) => value.slice(0, -1))}>Backspace</Button>
            </Stack>
          </Surface>
        </Grid>

        <Grid item xs={12} lg={3.5}>
          <Surface sx={{ p: 2.5, height: '100%' }}>
            <SectionHeader title="Call Notes" caption="Disposition-ready notes for wrap up." />
            <TextField multiline minRows={10} fullWidth label="Notes" placeholder="Capture objections, intent, next steps..." />
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
              <Button fullWidth variant="contained" startIcon={<NotesIcon />}>Save</Button>
              <Button fullWidth variant="outlined" startIcon={<PauseIcon />}>Wrap Up</Button>
            </Stack>
          </Surface>
        </Grid>

        <Grid item xs={12}>
          <Surface sx={{ p: 2.5 }}>
            <SectionHeader title="Call Timeline" caption="Recent activity and previous attempts for this lead." />
            <Grid container spacing={1.5}>
              {timeline.map(([event, time]) => (
                <Grid item xs={12} md={3} key={event}>
                  <Box sx={{ p: 1.75, borderRadius: 3, bgcolor: '#F8FAFC', border: `1px solid ${palette.border}` }}>
                    <Typography variant="body2" fontWeight={800}>{event}</Typography>
                    <Typography variant="caption" color="text.secondary">{time}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Surface>
        </Grid>
      </Grid>
    </>
  );
}

function Control({ label, color, icon, disabled, onClick }: { label: string; color: string; icon: ReactNode; disabled?: boolean; onClick?: () => void }) {
  return (
    <Stack alignItems="center" spacing={0.75}>
      <IconButton
        disabled={disabled}
        onClick={onClick}
        sx={{
          width: 68,
          height: 68,
          color: '#fff',
          bgcolor: color,
          boxShadow: `0 16px 30px ${alpha(color, 0.25)}`,
          '&:hover': { bgcolor: color }
        }}
      >
        {icon}
      </IconButton>
      <Typography variant="caption" fontWeight={800}>{label}</Typography>
    </Stack>
  );
}
