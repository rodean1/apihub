import type { AuthUser, Role } from './types';

/** Safe on both server and client: it only reads the user it's given. */
export const isAdmin = (user: AuthUser | null | undefined) => user?.role === 'ADMIN';

export const ROLE_LABELS: Record<Role, string> = { USER: 'User', ADMIN: 'Admin' };

export const ROLES = Object.keys(ROLE_LABELS) as Role[];

export const isRole = (value: string): value is Role => value in ROLE_LABELS;
