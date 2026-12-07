import type { CatalogParams } from '../../types';

export interface CatalogToolbarProps {
  initialParams: CatalogParams;
  /** Versions in use, for the version filter. */
  versions: number[];
}
