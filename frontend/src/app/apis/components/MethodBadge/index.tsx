'use client';

import { MethodBadgeRoot } from './styled';
import type { MethodBadgeProps } from './types';

export default function MethodBadge({ method }: MethodBadgeProps) {
  return (
    <MethodBadgeRoot method={method}>
      {method}
    </MethodBadgeRoot>
  );
}
