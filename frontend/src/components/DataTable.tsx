import {
  Box,
  Checkbox,
  IconButton,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import FilterListIcon from '@mui/icons-material/FilterList';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import SearchIcon from '@mui/icons-material/Search';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import type { ReactNode } from 'react';
import { Surface, ToolbarButton } from './DesignSystem';
import { palette } from '../theme';

export interface Column<T> {
  label: string;
  render: (row: T) => ReactNode;
  width?: number | string;
}

export default function DataTable<T>({
  columns,
  rows,
  title,
  subtitle,
  enableSelection = true,
  onRowClick
}: {
  columns: Column<T>[];
  rows: T[];
  title?: string;
  subtitle?: string;
  enableSelection?: boolean;
  onRowClick?: (row: T) => void;
}) {
  return (
    <Surface>
      {(title || subtitle) && (
        <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" spacing={2} sx={{ p: 2 }}>
          <Box>
            {title && <Typography variant="h6">{title}</Typography>}
            {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <TextField
              placeholder="Search"
              sx={{ width: { xs: '100%', sm: 260 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
            />
            <ToolbarButton icon={<FilterListIcon />}>Filters</ToolbarButton>
            <ToolbarButton icon={<ViewColumnIcon />}>Columns</ToolbarButton>
            <ToolbarButton icon={<DownloadIcon />}>Export</ToolbarButton>
          </Stack>
        </Stack>
      )}
      <TableContainer sx={{ maxHeight: 560 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              {enableSelection && (
                <TableCell padding="checkbox">
                  <Checkbox size="small" />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell key={column.label} sx={{ width: column.width }}>
                  <Stack direction="row" alignItems="center" spacing={0.5}>
                    <span>{column.label}</span>
                    <Tooltip title="Sort">
                      <IconButton size="small">
                        <SwapVertIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow
                key={index}
                hover
                onClick={() => onRowClick?.(row)}
                sx={{
                  cursor: onRowClick ? 'pointer' : 'default',
                  '&:hover': { bgcolor: '#F8FBFF' },
                  '& td': { borderColor: palette.border, py: 1.4 }
                }}
              >
                {enableSelection && (
                  <TableCell padding="checkbox" onClick={(event) => event.stopPropagation()}>
                    <Checkbox size="small" />
                  </TableCell>
                )}
                {columns.map((column) => <TableCell key={column.label}>{column.render(row)}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Surface>
  );
}
