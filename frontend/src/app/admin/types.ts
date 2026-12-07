import type { ReactNode } from 'react';

export interface AdminLayoutProps {
  children: ReactNode;
}

export interface AdminErrorProps {
  error: unknown;
  retry: () => void;
}
