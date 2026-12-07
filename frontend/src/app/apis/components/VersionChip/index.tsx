'use client';

import { formatVersion } from '../../helpers';
import { VersionChipRoot } from './styled';
import type { VersionChipProps } from './types';

export default function VersionChip({ version }: VersionChipProps) {
  return <VersionChipRoot label={formatVersion(version)} size="small" aria-label={`Version ${version}`} />;
}
