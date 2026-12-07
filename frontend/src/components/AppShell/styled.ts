'use client';

import AppBar from '@mui/material/AppBar';
import { styled } from '@mui/material/styles';
import Toolbar from '@mui/material/Toolbar';
import NextLink from 'next/link';
import { T } from '@/lib/theme';

export const AppShellBar = styled(AppBar)({
  background: T.surface,
  color: T.ink,
  borderBottom: `1px solid ${T.line}`,
  boxShadow: 'none',
});

export const AppShellToolbar = styled(Toolbar)({
  display: 'flex',
  justifyContent: 'space-between',
  gap: 16,
});

export const AppShellBrand = styled(NextLink)({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  fontSize: 18,
  fontWeight: 700,
  color: T.ink,
  textDecoration: 'none',
  '&:hover': { color: T.accentInk },
});

export const AppShellActions = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

export const AppShellUser = styled('span')(({ theme }) => ({
  maxWidth: 220,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontSize: 13,
  color: T.ink2,
  [theme.breakpoints.down('sm')]: { display: 'none' },
}));
