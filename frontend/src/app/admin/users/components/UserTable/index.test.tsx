import { fireEvent, screen, within } from '@testing-library/react';
import { deleteUser, updateUserRole } from '@/api/actions';
import type { ManagedUser } from '@/lib/types';
import { renderWithTheme } from '@/test/renderWithTheme';
import UserTable from '.';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('@/api/actions', () => ({ updateUserRole: vi.fn(), deleteUser: vi.fn() }));

const users: ManagedUser[] = [
  { id: 'a1', email: 'admin@example.com', role: 'ADMIN', createdAt: '2026-12-01T00:00:00.000Z' },
  { id: 'u1', email: 'user@example.com', role: 'USER', createdAt: '2026-12-02T00:00:00.000Z' },
];

beforeEach(() => {
  vi.clearAllMocks();
});

const roleSelect = (email: string) => screen.getByRole('combobox', { name: `Role for ${email}` });

describe('UserTable', () => {
  it("locks the admin's own role and offers no delete for them", () => {
    renderWithTheme(<UserTable users={users} currentUserId="a1" />);
    expect(screen.getByText('(you)')).toBeInTheDocument();
    expect(roleSelect('admin@example.com')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText("You can't change your own role")).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete admin@example.com' })).not.toBeInTheDocument();
    expect(screen.getByText('Dec 2, 2026')).toBeInTheDocument();
  });

  it('changes a role', async () => {
    vi.mocked(updateUserRole).mockResolvedValue({ ok: true, data: { ...users[1], role: 'ADMIN' } });
    renderWithTheme(<UserTable users={users} currentUserId="a1" />);
    fireEvent.mouseDown(roleSelect('user@example.com'));
    fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Admin' }));
    await vi.waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(updateUserRole).toHaveBeenCalledWith('u1', 'ADMIN');
  });

  it('puts the role back and explains when the change fails', async () => {
    vi.mocked(updateUserRole).mockResolvedValue({
      ok: false,
      error: { status: 404, message: 'User "u1" not found', issues: [] },
    });
    renderWithTheme(<UserTable users={users} currentUserId="a1" />);
    fireEvent.mouseDown(roleSelect('user@example.com'));
    fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Admin' }));
    expect(await screen.findByText('User "u1" not found')).toBeInTheDocument();
    expect(roleSelect('user@example.com')).toHaveTextContent('User');
  });

  it('deletes a user after confirming', async () => {
    vi.mocked(deleteUser).mockResolvedValue({ ok: true, data: null });
    renderWithTheme(<UserTable users={users} currentUserId="a1" />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete user@example.com' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete user@example.com?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    await vi.waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(deleteUser).toHaveBeenCalledWith('u1');
  });
});
