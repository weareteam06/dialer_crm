import {
  Avatar,
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
  alpha
} from '@mui/material';
import type { ReactNode } from 'react';
import { palette } from '../theme';

export function Surface({
  children,
  sx,
  className
}: {
  children: ReactNode;
  sx?: object;
  className?: string;
}) {
  return (
    <Paper
      variant="outlined"
      className={`rounded-xl border border-brand-line bg-white shadow-premium ${className ?? ''}`}
      sx={{
        borderRadius: 3,
        borderColor: palette.border,
        background: 'rgba(255, 255, 255, 0.92)',
        boxShadow: '0 16px 38px rgba(15, 23, 42, 0.06)',
        ...sx
      }}
    >
      {children}
    </Paper>
  );
}

export function SectionHeader({
  title,
  caption,
  action
}: {
  title: string;
  caption?: string;
  action?: ReactNode;
}) {
  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ mb: 2 }}>
      <Box>
        <Typography variant="h6">{title}</Typography>
        {caption && <Typography variant="body2" color="text.secondary">{caption}</Typography>}
      </Box>
      {action}
    </Stack>
  );
}

export function StatusBadge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    NEW: palette.secondary,
    ASSIGNED: palette.primary,
    CALLBACK: palette.warning,
    INTERESTED: palette.success,
    NOT_INTERESTED: palette.danger,
    DNC: '#7C3AED',
    CLOSED: '#0F766E',
    RUNNING: palette.success,
    PAUSED: palette.warning,
    STOPPED: palette.danger,
    READY: palette.primary,
    TALKING: palette.success,
    WRAPUP: palette.warning,
    OFFLINE: palette.danger,
    LOGIN: palette.secondary
  };
  const color = colors[value] || palette.primary;
  return (
    <Chip
      size="small"
      label={value.split('_').join(' ')}
      sx={{
        bgcolor: alpha(color, 0.1),
        color,
        border: `1px solid ${alpha(color, 0.18)}`,
        height: 26
      }}
    />
  );
}

export function Sparkline({ values, color = palette.primary }: { values: number[]; color?: string }) {
  const max = Math.max(...values, 1);
  const points = values
    .map((value, index) => `${(index / Math.max(values.length - 1, 1)) * 100},${36 - (value / max) * 30}`)
    .join(' ');
  return (
    <Box component="svg" viewBox="0 0 100 40" sx={{ width: 96, height: 42, overflow: 'visible' }}>
      <polyline fill="none" stroke={alpha(color, 0.18)} strokeWidth="8" points={points} strokeLinecap="round" strokeLinejoin="round" />
      <polyline fill="none" stroke={color} strokeWidth="3" points={points} strokeLinecap="round" strokeLinejoin="round" />
    </Box>
  );
}

export function MetricCard({
  label,
  value,
  icon,
  trend,
  series,
  accent = palette.primary
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend: string;
  series: number[];
  accent?: string;
}) {
  const positive = !trend.startsWith('-');
  return (
    <Surface sx={{ p: 2.25 }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
        <Avatar sx={{ bgcolor: alpha(accent, 0.12), color: accent, width: 44, height: 44 }}>{icon}</Avatar>
        <Sparkline values={series} color={accent} />
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>{label}</Typography>
      <Stack direction="row" alignItems="end" justifyContent="space-between" spacing={1}>
        <Typography variant="h4" sx={{ lineHeight: 1.1 }}>{value}</Typography>
        <Chip
          size="small"
          label={trend}
          sx={{
            bgcolor: alpha(positive ? palette.success : palette.danger, 0.1),
            color: positive ? palette.success : palette.danger,
            fontWeight: 800
          }}
        />
      </Stack>
    </Surface>
  );
}

export function BarChart({ values, labels, color = palette.primary }: { values: number[]; labels: string[]; color?: string }) {
  const max = Math.max(...values, 1);
  return (
    <Stack direction="row" alignItems="end" spacing={1.2} sx={{ height: 220, pt: 2 }}>
      {values.map((value, index) => (
        <Stack key={`${labels[index]}-${index}`} alignItems="center" justifyContent="end" spacing={1} sx={{ flex: 1, minWidth: 0, height: '100%' }}>
          <Box
            sx={{
              width: '100%',
              minWidth: 18,
              maxWidth: 42,
              height: `${Math.max(12, (value / max) * 170)}px`,
              borderRadius: '10px 10px 4px 4px',
              background: `linear-gradient(180deg, ${color}, ${alpha(color, 0.45)})`
            }}
          />
          <Typography variant="caption" color="text.secondary" noWrap>{labels[index]}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}

export function ProgressStat({ label, value, meta, color = palette.primary }: { label: string; value: number; meta: string; color?: string }) {
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
        <Typography variant="body2" fontWeight={700}>{label}</Typography>
        <Typography variant="body2" color="text.secondary">{meta}</Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={value}
        sx={{
          height: 9,
          borderRadius: 999,
          bgcolor: alpha(color, 0.12),
          '& .MuiLinearProgress-bar': { borderRadius: 999, bgcolor: color }
        }}
      />
    </Box>
  );
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return (
    <Surface sx={{ p: 4, textAlign: 'center' }}>
      <Skeleton variant="rounded" width={72} height={72} sx={{ mx: 'auto', mb: 2, borderRadius: 3 }} />
      <Typography variant="h6">{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420, mx: 'auto', mt: 0.5, mb: 2 }}>{message}</Typography>
      {action}
    </Surface>
  );
}

export function ToolbarButton({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Button variant="outlined" size="small" startIcon={icon} sx={{ whiteSpace: 'nowrap' }}>
      {children}
    </Button>
  );
}
