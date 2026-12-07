import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { ApisAPI } from '@/api/services/ApisAPI';
import { requireAdmin } from '@/lib/currentUser';
import ApiForm from '../../components/ApiForm';
import { PageHeader } from '../../styled';
import { getApiOrNotFound } from '../helpers';
import type { DetailPageProps } from '../types';

export async function generateMetadata({ params }: DetailPageProps): Promise<Metadata> {
  const api = await getApiOrNotFound(decodeURIComponent((await params).id));
  return { title: `Edit ${api.name} · APIHub` };
}

export default async function EditApiPage({ params }: DetailPageProps) {
  await requireAdmin();
  const [api, categories, versions] = await Promise.all([
    getApiOrNotFound(decodeURIComponent((await params).id)),
    ApisAPI.categories(),
    ApisAPI.versions(),
  ]);

  return (
    <>
      <PageHeader>
        <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
          Edit {api.name}
        </Typography>
      </PageHeader>
      <ApiForm mode="edit" initialApi={api} categories={categories} versions={versions} />
    </>
  );
}
