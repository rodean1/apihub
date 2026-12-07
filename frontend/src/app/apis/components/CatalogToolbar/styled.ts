'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

export const CatalogToolbarRoot = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 12,
  marginBottom: 24,
  [theme.breakpoints.down('sm')]: { '& > *': { flexBasis: '100%' } },
}));

export const SortControls = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
});
