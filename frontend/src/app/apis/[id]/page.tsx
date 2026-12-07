import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/currentUser';
import { isAdmin } from '@/lib/roles';
import ApiHeader from './components/ApiHeader';
import EndpointTable from './components/EndpointTable';
import { getApiOrNotFound } from './helpers';
import type { DetailPageProps } from './types';

export async function generateMetadata({ params }: DetailPageProps): Promise<Metadata> {
  const api = await getApiOrNotFound(decodeURIComponent((await params).id));
  return { title: `${api.name} · APIHub` };
}

export default async function ApiDetailPage({ params }: DetailPageProps) {
  const [api, user] = await Promise.all([getApiOrNotFound(decodeURIComponent((await params).id)), getCurrentUser()]);

  return (
    <>
      <ApiHeader api={api} canEdit={isAdmin(user)} />
      <Typography variant="h2" sx={{ mt: 4, mb: 2 }}>
        Endpoints ({api.endpoints.length})
      </Typography>
      <EndpointTable endpoints={api.endpoints} />
    </>
  );
}
