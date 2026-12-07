'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';

/** Page title row: title block on the left, actions on the right. Used by every page under /apis. */
export const PageHeader = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: 16,
  marginBottom: 24,
});
