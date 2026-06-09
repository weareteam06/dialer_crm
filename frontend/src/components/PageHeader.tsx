import { Box, Stack, Typography } from '@mui/material';
import type { ReactNode } from 'react';

export default function PageHeader({
  title,
  subtitle,
  actions
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
      <Box>
        <Typography variant="h4" sx={{ fontSize: { xs: 28, md: 32 }, lineHeight: 1.15 }}>{title}</Typography>
        {subtitle && <Typography variant="body1" color="text.secondary" sx={{ mt: 0.75 }}>{subtitle}</Typography>}
      </Box>
      <Box>{actions}</Box>
    </Stack>
  );
}
