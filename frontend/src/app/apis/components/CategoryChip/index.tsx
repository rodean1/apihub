'use client';

import Chip from '@mui/material/Chip';
import { T } from '@/lib/theme';
import type { CategoryChipProps } from './types';

export default function CategoryChip({ category }: CategoryChipProps) {
  return (
    <Chip
      label={category}
      size="small"
      variant="outlined"
      sx={{ borderRadius: T.radiusSm, borderColor: T.line, color: T.ink2 }}
    />
  );
}
