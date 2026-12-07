import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { ApisAPI } from '@/api/services/ApisAPI';
import { requireAdmin } from '@/lib/currentUser';
import ApiForm from '../components/ApiForm';
import { PageHeader } from '../styled';

export const metadata: Metadata = { title: 'New API · APIHub' };

export default async function NewApiPage() {
  // Reads the session cookie, so this also renders per request, with categories that are current.
  await requireAdmin();
  const [categories, versions] = await Promise.all([ApisAPI.categories(), ApisAPI.versions()]);

  return (
    <>
      <PageHeader>
        <Typography variant="h1">New API</Typography>
      </PageHeader>
      <ApiForm mode="create" categories={categories} versions={versions} />
    </>
  );
}
