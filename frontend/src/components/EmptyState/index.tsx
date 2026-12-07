'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { T } from '@/lib/theme';
import { EmptyStateIcon, EmptyStateRoot } from './styled';
import type { EmptyStateProps } from './types';

export default function EmptyState({ icon, title, hint, action, titleComponent = 'h2' }: EmptyStateProps) {
  return (
    <EmptyStateRoot>
      <EmptyStateIcon aria-hidden>{icon}</EmptyStateIcon>
      <Typography variant="h3" component={titleComponent}>
        {title}
      </Typography>
      {hint && (
        <Typography variant="body2" sx={{ color: T.ink2 }}>
          {hint}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </EmptyStateRoot>
  );
}
