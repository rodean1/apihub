'use client';

import AddIcon from '@mui/icons-material/Add';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import NextLink from 'next/link';
import { signOut } from '@/api/actions';
import { isAdmin } from '@/lib/roles';
import { T } from '@/lib/theme';
import { AppShellActions, AppShellBar, AppShellBrand, AppShellToolbar, AppShellUser } from './styled';
import type { AppShellProps } from './types';

export default function AppShell({ children, user }: AppShellProps) {
  return (
    <>
      <AppShellBar position="sticky">
        <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
          <AppShellToolbar disableGutters>
            <AppShellBrand href="/apis">
              <HubOutlinedIcon aria-hidden sx={{ color: T.accent }} />
              APIHub
            </AppShellBrand>
            <AppShellActions>
              {isAdmin(user) && (
                <>
                  <Button component={NextLink} href="/admin/invites" size="small">
                    Invites
                  </Button>
                  <Button component={NextLink} href="/admin/users" size="small">
                    Users
                  </Button>
                  <Button component={NextLink} href="/apis/new" variant="contained" startIcon={<AddIcon />}>
                    New API
                  </Button>
                </>
              )}
              {user ? (
                <>
                  <AppShellUser title={user.email}>{user.email}</AppShellUser>
                  {/* A form, so signing out works as a plain POST to the Server Action. */}
                  <form action={signOut}>
                    <Button type="submit" variant="outlined" size="small">
                      Sign out
                    </Button>
                  </form>
                </>
              ) : (
                <Button component={NextLink} href="/login" variant="outlined">
                  Sign in
                </Button>
              )}
            </AppShellActions>
          </AppShellToolbar>
        </Container>
      </AppShellBar>
      <Container component="main" maxWidth="lg" sx={{ px: { xs: 2, sm: 3 }, py: 4 }}>
        {children}
      </Container>
    </>
  );
}
