'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const ApiHeaderMeta = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  marginTop: 8,
});

/** Inline monospace id. */
export const Code = styled('code')({
  fontFamily: T.fontMono,
  fontSize: '0.9em',
  padding: '1px 6px',
  borderRadius: T.radiusSm,
  background: T.accentSoft,
  color: T.accentInk,
  overflowWrap: 'anywhere',
});
