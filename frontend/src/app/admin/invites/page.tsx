import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { InvitesAPI } from '@/api/services/InvitesAPI';
import { T } from '@/lib/theme';
import InviteForm from './components/InviteForm';
import InviteTable from './components/InviteTable';

export const metadata: Metadata = { title: 'Invites · APIHub' };

export default async function InvitesPage() {
  // The admin check is in ../layout.tsx.
  const invites = await InvitesAPI.list();

  return (
    <>
      <Typography variant="h1">Invites</Typography>
      <Typography variant="body2" sx={{ color: T.ink2, mt: 0.5, mb: 3 }}>
        APIHub is invite-only. An invite emails a code that works once, for that address only, for 7 days.
      </Typography>
      <InviteForm />
      <Typography variant="h2" sx={{ mt: 4, mb: 2 }}>
        Pending ({invites.length})
      </Typography>
      <InviteTable invites={invites} />
    </>
  );
}
