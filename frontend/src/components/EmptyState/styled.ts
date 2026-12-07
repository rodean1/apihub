'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const EmptyStateRoot = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 8,
  padding: '48px 24px',
  textAlign: 'center',
  border: `1px dashed ${T.line}`,
  borderRadius: T.radiusMd,
  background: T.surface,
});

export const EmptyStateIcon = styled(Box)({
  display: 'grid',
  placeItems: 'center',
  width: 48,
  height: 48,
  marginBottom: 8,
  borderRadius: '50%',
  color: T.accentInk,
  background: T.accentSoft,
});
