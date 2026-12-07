'use client';

import Pagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';
import NextLink from 'next/link';
import { buildCatalogQuery } from '../../helpers';
import { CatalogPaginationRoot } from './styled';
import type { CatalogPaginationProps } from './types';

/** Page links that keep the search and sort. Each is a real link, so pages can be opened in a new tab. */
export default function CatalogPagination({ params, pageCount }: CatalogPaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <CatalogPaginationRoot>
      <Pagination
        page={params.page}
        count={pageCount}
        color="primary"
        aria-label="Catalog pages"
        renderItem={(item) => (
          <PaginationItem
            {...item}
            component={NextLink}
            href={`/apis${buildCatalogQuery({ ...params, page: item.page ?? 1 })}`}
          />
        )}
      />
    </CatalogPaginationRoot>
  );
}
