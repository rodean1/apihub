'use client';

import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const EndpointPath = styled('code')({
  fontFamily: T.fontMono,
  fontSize: 13,
  color: T.ink,
  overflowWrap: 'anywhere',
});

export const PathParam = styled('span')({
  color: T.accentInk,
  fontWeight: 600,
  whiteSpace: 'nowrap',
});
