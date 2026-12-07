'use client';

import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const InviteFormRoot = styled('form')({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  gap: 12,
  padding: 20,
  background: T.surface,
  border: `1px solid ${T.line}`,
  borderRadius: T.radiusMd,
  boxShadow: T.shadowCard,
});
