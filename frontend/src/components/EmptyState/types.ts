import type { ReactNode } from 'react';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
  /** Use 'h1' when the empty state is the whole page (not-found). */
  titleComponent?: 'h1' | 'h2';
}
