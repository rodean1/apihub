'use client';

import Chip from '@mui/material/Chip';
import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';

export const VersionChipRoot = styled(Chip)({
  borderRadius: T.radiusSm,
  background: T.accentSoft,
  color: T.accent,
  fontFamily: T.fontMono,
  fontWeight: 600,
});
