import 'server-only';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { ApiError } from '@/api/ApiError';
import { AuthAPI } from '@/api/services/AuthAPI';
import { isAdmin } from './roles';
import { getSessionToken } from './session';
import type { AuthUser } from './types';

/**
 * The signed-in user, or null when signed out or the session has expired. Cached per request, so
 * the layout and the page share one lookup. A backend outage also gives null here, so the shell
 * still renders and the page's own call shows the error.
 */
export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  if (!(await getSessionToken())) return null;
  try {
    return await AuthAPI.me();
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
});

/**
 * For admin-only pages: sends anonymous visitors to sign in, and shows everyone else the 404 page,
 * since to anyone but an admin these pages don't exist. The backend checks the role again on every
 * call, so this is for a good experience, not for security.
 */
export async function requireAdmin(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (!isAdmin(user)) notFound();
  return user;
}
