import { alpha, createTheme } from '@mui/material/styles';

export const palette = {
  primary: '#2563EB',
  secondary: '#0EA5E9',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  background: '#F8FAFC',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0'
};

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: palette.primary },
    secondary: { main: palette.secondary },
    success: { main: palette.success },
    warning: { main: palette.warning },
    error: { main: palette.danger },
    background: { default: palette.background, paper: palette.card },
    text: { primary: palette.text, secondary: palette.muted },
    divider: palette.border
  },
  shape: { borderRadius: 12 },
  shadows: [
    'none',
    '0 1px 2px rgba(15, 23, 42, 0.04)',
    '0 8px 24px rgba(15, 23, 42, 0.06)',
    '0 14px 36px rgba(15, 23, 42, 0.08)',
    ...Array(21).fill('0 18px 45px rgba(15, 23, 42, 0.10)')
  ] as any,
  typography: {
    fontFamily: ['Inter', 'Segoe UI', 'Arial', 'sans-serif'].join(','),
    h1: { fontWeight: 700, letterSpacing: 0 },
    h2: { fontWeight: 700, letterSpacing: 0 },
    h3: { fontWeight: 700, letterSpacing: 0 },
    h4: { fontWeight: 700, letterSpacing: 0 },
    h5: { fontWeight: 700, letterSpacing: 0 },
    h6: { fontWeight: 700, letterSpacing: 0 },
    body1: { fontWeight: 400, letterSpacing: 0 },
    body2: { fontWeight: 400, letterSpacing: 0 },
    button: { textTransform: 'none', fontWeight: 700, letterSpacing: 0 },
    allVariants: { letterSpacing: 0 }
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background:
            'radial-gradient(circle at top left, rgba(37, 99, 235, 0.08), transparent 28%), #F8FAFC',
          color: palette.text
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderColor: palette.border
        }
      }
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 12, minHeight: 40 },
        containedPrimary: {
          background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
          boxShadow: `0 12px 24px ${alpha(palette.primary, 0.22)}`
        },
        outlined: {
          borderColor: palette.border,
          color: palette.text,
          backgroundColor: '#fff'
        }
      }
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            backgroundColor: '#fff'
          }
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 10, fontWeight: 700 }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: '#F8FAFC',
          color: palette.muted,
          fontSize: 12,
          fontWeight: 800,
          textTransform: 'uppercase'
        }
      }
    }
  }
});
