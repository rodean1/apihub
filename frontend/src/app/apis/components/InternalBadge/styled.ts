'use client';

import Chip from '@mui/material/Chip';
import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const InternalBadgeRoot = styled(Chip)({
  borderRadius: T.radiusSm,
  background: T.warnSoft,
  color: T.ink,
  fontWeight: 600,
  '& .MuiChip-icon': { color: T.warn },
});
