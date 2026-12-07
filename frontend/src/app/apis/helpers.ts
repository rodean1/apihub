import type { ListApisParams, SortField, SortOrder } from '@/lib/types';
import type { CatalogParams, RawSearchParams, SortOption } from './types';

export const SORT_OPTIONS: SortOption[] = [
  { value: 'name', label: 'Name' },
  { value: 'category', label: 'Category' },
  { value: 'endpointCount', label: 'Endpoint count' },
  { value: 'createdAt', label: 'Date created' },
  { value: 'updatedAt', label: 'Last updated' },
];

export const DEFAULT_SORT_BY: SortField = 'name';
export const DEFAULT_ORDER: SortOrder = 'asc';

/** APIs per catalog page. The backend allows up to 100. */
export const PAGE_SIZE = 10;

/** The backend rejects longer search terms with a 400. */
const MAX_SEARCH_LENGTH = 100;

const firstValue = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const isSortField = (value: string | undefined): value is SortField =>
  SORT_OPTIONS.some((option) => option.value === value);

const isSortOrder = (value: string | undefined): value is SortOrder => value === 'asc' || value === 'desc';

/** A whole number from 1 up, written plainly ("2", not "2.0" or "02"), or null. */
const parsePositiveInt = (value: string | undefined, maxDigits: number) =>
  value && new RegExp(`^[1-9]\\d{0,${maxDigits - 1}}$`).test(value) ? Number(value) : null;

/** How a version is shown everywhere: "v2". */
export const formatVersion = (version: number) => `v${version}`;

/** Turns raw URL params into valid catalog params, falling back to defaults for anything unknown. */
export function parseCatalogParams(searchParams: RawSearchParams): CatalogParams {
  const search = (firstValue(searchParams.search) ?? '').trim().slice(0, MAX_SEARCH_LENGTH).trim();
  const sortBy = firstValue(searchParams.sortBy);
  const order = firstValue(searchParams.order);
  return {
    search,
    sortBy: isSortField(sortBy) ? sortBy : DEFAULT_SORT_BY,
    order: isSortOrder(order) ? order : DEFAULT_ORDER,
    // The backend allows versions up to 999; an unreadable version means every version.
    version: parsePositiveInt(firstValue(searchParams.version), 3),
    page: parsePositiveInt(firstValue(searchParams.page), 6) ?? 1,
  };
}

/** Builds the catalog query string ("" or "?…"), leaving out empty and default values. */
export function buildCatalogQuery({ search, sortBy, order, version, page }: ListApisParams): string {
  const query = new URLSearchParams();
  const trimmedSearch = search?.trim();
  if (trimmedSearch) query.set('search', trimmedSearch);
  if (sortBy && sortBy !== DEFAULT_SORT_BY) query.set('sortBy', sortBy);
  if (order && order !== DEFAULT_ORDER) query.set('order', order);
  if (version) query.set('version', String(version));
  if (page && page > 1) query.set('page', String(page));
  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

/** How many pages `total` APIs fill; at least 1, so an empty catalog still has a page 1. */
export const pageCount = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE));
