'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { T } from '@/lib/theme';
import CategoryChip from '../../CategoryChip';
import InternalBadge from '../../InternalBadge';
import VersionChip from '../../VersionChip';
import { formatEndpointCount } from './helpers';
import { ApiCardDescription, ApiCardFooter, ApiCardHeader, ApiCardRoot } from './styled';
import type { ApiCardProps } from './types';

export default function ApiCard({ api }: ApiCardProps) {
  return (
    <ApiCardRoot href={`/apis/${encodeURIComponent(api.id)}`}>
      <ApiCardHeader>
        <Typography variant="h3" component="h2" sx={{ overflowWrap: 'anywhere' }}>
          {api.name}
        </Typography>
        {api.internal && <InternalBadge />}
      </ApiCardHeader>
      <Stack direction="row" spacing={1}>
        <VersionChip version={api.version} />
        <CategoryChip category={api.category} />
      </Stack>
      <ApiCardDescription variant="body2">{api.description || 'No description.'}</ApiCardDescription>
      <ApiCardFooter>
        <Typography variant="caption">{formatEndpointCount(api.endpointCount)}</Typography>
        <Typography variant="caption" sx={{ fontFamily: T.fontMono, overflowWrap: 'anywhere' }}>
          {api.slug}
        </Typography>
      </ApiCardFooter>
    </ApiCardRoot>
  );
}
