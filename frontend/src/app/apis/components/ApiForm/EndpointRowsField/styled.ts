'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const EndpointRow = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  alignItems: 'start',
  gap: 12,
  paddingBottom: 16,
  borderBottom: `1px solid ${T.line}`,
  [theme.breakpoints.up('md')]: { gridTemplateColumns: '150px 1fr 1fr auto' },
}));

/** On small screens the remove button sits beside the method select, and the text fields span the row. */
export const EndpointRowWideCell = styled(Box)(({ theme }) => ({
  gridColumn: '1 / -1',
  [theme.breakpoints.up('md')]: { gridColumn: 'auto' },
}));

export const EndpointRemoveCell = styled(Box)(({ theme }) => ({
  gridRow: 1,
  gridColumn: 2,
  paddingTop: 4,
  [theme.breakpoints.up('md')]: { gridRow: 'auto', gridColumn: 'auto' },
}));
