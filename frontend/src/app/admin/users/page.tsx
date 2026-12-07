import Typography from '@mui/material/Typography';
import type { Metadata } from 'next';
import { UsersAPI } from '@/api/services/UsersAPI';
import { requireAdmin } from '@/lib/currentUser';
import { T } from '@/lib/theme';
import UserTable from './components/UserTable';

export const metadata: Metadata = { title: 'Users · APIHub' };

export default async function UsersPage() {
  // ../layout.tsx has already checked; this is the same cached lookup, for the admin's own id.
  const [admin, users] = await Promise.all([requireAdmin(), UsersAPI.list()]);

  return (
    <>
      <Typography variant="h1">Users</Typography>
      <Typography variant="body2" sx={{ color: T.ink2, mt: 0.5, mb: 3 }}>
        Users see internal APIs. Admins can also add, edit and delete APIs, invite people and manage users.
      </Typography>
      <UserTable users={users} currentUserId={admin.id} />
    </>
  );
}
