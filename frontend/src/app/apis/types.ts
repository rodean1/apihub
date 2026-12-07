import type { SortField, SortOrder } from '@/lib/types';

/** Catalog URL state after validation: always complete, always backend-safe. */
export interface CatalogParams {
  search: string;
  sortBy: SortField;
  order: SortOrder;
  /** Only this version; null for every version. */
  version: number | null;
  /** Counted from 1. */
  page: number;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

export interface CatalogPageProps {
  searchParams: Promise<RawSearchParams>;
}

export interface CatalogErrorProps {
  error: unknown;
  retry: () => void;
}

export interface SortOption {
  value: SortField;
  label: string;
}
