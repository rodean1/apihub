'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { T } from '@/lib/theme';

export const ApiCardRoot = styled(NextLink)({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  height: '100%',
  padding: 20,
  color: 'inherit',
  textDecoration: 'none',
  background: T.surface,
  border: `1px solid ${T.line}`,
  borderRadius: T.radiusMd,
  boxShadow: T.shadowCard,
  transition: `box-shadow ${T.transition}, border-color ${T.transition}`,
  '&:hover, &:focus-visible': { boxShadow: T.shadowRaised, borderColor: T.accent },
});

export const ApiCardHeader = styled(Box)({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 8,
});

export const ApiCardDescription = styled(Typography)({
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  overflowWrap: 'anywhere',
  color: T.ink2,
  flexGrow: 1,
});

export const ApiCardFooter = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
  paddingTop: 12,
  borderTop: `1px solid ${T.line}`,
  color: T.ink3,
});
