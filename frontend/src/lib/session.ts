import 'server-only';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'apihub_session';

/** Matches the backend's token lifetime (TOKEN_TTL_SECONDS). */
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

/**
 * The session token lives in an httpOnly cookie: the browser sends it to this server with every
 * page request and Server Action, and page JavaScript can't read it. This server forwards it to the
 * backend as a Bearer token (see the request interceptor in src/api/axios.ts).
 */
export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** Only from a Server Action or Route Handler: pages can read cookies but not set them. */
export async function setSessionCookie(token: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
