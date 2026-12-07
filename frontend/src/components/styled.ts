'use client';

import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

/** The card surface every data table sits in (STYLE.md §9, Tables). */
export const TableSurface = styled(TableContainer)({
  background: T.surface,
  border: `1px solid ${T.line}`,
  borderRadius: T.radiusMd,
  boxShadow: T.shadowCard,
});

/** A table header cell in the overline style. */
export const TableHeadCell = styled(TableCell)({
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: T.ink3,
  background: T.canvas,
});
