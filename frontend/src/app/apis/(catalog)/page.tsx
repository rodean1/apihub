import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ApisAPI } from '@/api/services/ApisAPI';
import { getCurrentUser } from '@/lib/currentUser';
import { isAdmin } from '@/lib/roles';
import { T } from '@/lib/theme';
import ApiGrid from '../components/ApiGrid';
import CatalogPagination from '../components/CatalogPagination';
import CatalogToolbar from '../components/CatalogToolbar';
import { buildCatalogQuery, formatVersion, PAGE_SIZE, pageCount, parseCatalogParams } from '../helpers';
import { PageHeader } from '../styled';
import type { CatalogPageProps } from '../types';

export const metadata: Metadata = { title: 'APIs · APIHub' };

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = parseCatalogParams(await searchParams);
  const [{ items, total }, versions, user] = await Promise.all([
    ApisAPI.list({ ...params, pageSize: PAGE_SIZE }),
    ApisAPI.versions(),
    getCurrentUser(),
  ]);
  const pages = pageCount(total);
  // A page past the end (an old link, or the last API on it deleted) goes to the last page instead.
  if (params.page > pages) redirect(`/apis${buildCatalogQuery({ ...params, page: pages })}`);
  const countLabel = [
    `${total} ${total === 1 ? 'API' : 'APIs'}`,
    params.version && `in ${formatVersion(params.version)}`,
    params.search && `matching "${params.search}"`,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <PageHeader>
        <Box>
          <Typography variant="h1">APIs</Typography>
          <Typography variant="body2" sx={{ color: T.ink2, mt: 0.5 }}>
            {countLabel}
          </Typography>
        </Box>
      </PageHeader>
      <CatalogToolbar initialParams={params} versions={versions} />
      <ApiGrid apis={items} search={params.search} version={params.version} canCreate={isAdmin(user)} />
      <CatalogPagination params={params} pageCount={pages} />
    </>
  );
}
