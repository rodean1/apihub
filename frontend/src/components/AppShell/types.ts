import type { ReactNode } from 'react';
import type { AuthUser } from '@/lib/types';

export interface AppShellProps {
  children: ReactNode;
  /** null when signed out. */
  user: AuthUser | null;
}
