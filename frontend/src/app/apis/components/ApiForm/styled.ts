'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const FormSection = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
  padding: 24,
  background: T.surface,
  border: `1px solid ${T.line}`,
  borderRadius: T.radiusMd,
  boxShadow: T.shadowCard,
});

export const FormActions = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: 8,
});
