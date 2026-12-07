'use client';

import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const AuthFormRoot = styled('form')({
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
  maxWidth: 420,
  margin: '32px auto 0',
  padding: 24,
  background: T.surface,
  border: `1px solid ${T.line}`,
  borderRadius: T.radiusMd,
  boxShadow: T.shadowCard,
});
