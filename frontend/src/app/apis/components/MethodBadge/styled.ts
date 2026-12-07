'use client';

import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';
import type { MethodBadgeRootProps } from './types';

export const MethodBadgeRoot = styled('span', {
  shouldForwardProp: (prop) => prop !== 'method',
})<MethodBadgeRootProps>(({ method }) => ({
  display: 'inline-flex',
  minWidth: 56,
  justifyContent: 'center',
  padding: '2px 8px',
  borderRadius: T.radiusSm,
  fontFamily: T.fontMono,
  fontSize: 12,
  fontWeight: 600,
  lineHeight: 1.5,
  color: T.method[method].ink,
  background: T.method[method].soft,
}));
