import { screen } from '@testing-library/react';
import type { AuthUser } from '@/lib/types';
import { renderWithTheme } from '@/test/renderWithTheme';
import AppShell from '.';

vi.mock('@/api/actions', () => ({ signOut: vi.fn() }));

const admin: AuthUser = { id: 'a1', email: 'admin@example.com', role: 'ADMIN' };
const user: AuthUser = { id: 'u1', email: 'user@example.com', role: 'USER' };

describe('AppShell', () => {
  it('links the brand to the catalog and renders its children', () => {
    renderWithTheme(<AppShell user={null}>page body</AppShell>);
    expect(screen.getByRole('link', { name: 'APIHub' })).toHaveAttribute('href', '/apis');
    expect(screen.getByText('page body')).toBeInTheDocument();
  });

  it('offers anonymous visitors only Sign in', () => {
    renderWithTheme(<AppShell user={null}>content</AppShell>);
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('link', { name: 'New API' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  });

  it('shows a user their email and Sign out, without admin links', () => {
    renderWithTheme(<AppShell user={user}>content</AppShell>);
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
    for (const name of ['New API', 'Invites', 'Users']) {
      expect(screen.queryByRole('link', { name })).not.toBeInTheDocument();
    }
  });

  it('gives admins New API, Invites and Users', () => {
    renderWithTheme(<AppShell user={admin}>content</AppShell>);
    expect(screen.getByRole('link', { name: 'New API' })).toHaveAttribute('href', '/apis/new');
    expect(screen.getByRole('link', { name: 'Invites' })).toHaveAttribute('href', '/admin/invites');
    expect(screen.getByRole('link', { name: 'Users' })).toHaveAttribute('href', '/admin/users');
  });
});
