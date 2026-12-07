import { requireAdmin } from '@/lib/currentUser';
import type { AdminLayoutProps } from './types';

/**
 * Guards every page under /admin. It runs here rather than in each page so it finishes before a
 * page starts streaming, which would otherwise turn the redirect and the 404 into 200 responses.
 */
export default async function AdminLayout({ children }: AdminLayoutProps) {
  await requireAdmin();
  return children;
}
