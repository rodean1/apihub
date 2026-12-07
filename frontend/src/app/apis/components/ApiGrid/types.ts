import type { ApiListItem } from '@/lib/types';

export interface ApiGridProps {
  apis: ApiListItem[];
  search: string;
  /** The version filter, if any, so an empty result can say which version is empty. */
  version: number | null;
  /** Admins only: offers New API when the catalog is empty. */
  canCreate: boolean;
}
