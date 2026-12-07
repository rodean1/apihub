import { fireEvent, screen } from '@testing-library/react';
import { createInvite, revokeInvite } from '@/api/actions';
import type { Invite } from '@/lib/types';
import { renderWithTheme } from '@/test/renderWithTheme';
import InviteForm from './InviteForm';
import InviteTable from './InviteTable';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('@/api/actions', () => ({ createInvite: vi.fn(), revokeInvite: vi.fn() }));

const invite: Invite = {
  id: 'i1',
  email: 'ana@example.com',
  role: 'ADMIN',
  expiresAt: '2026-12-17T12:00:00.000Z',
  expired: false,
  createdAt: '2026-12-10T12:00:00.000Z',
  invitedBy: 'admin@example.com',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('InviteForm', () => {
  it('sends the invite, says where the email went, and refreshes the list', async () => {
    vi.mocked(createInvite).mockResolvedValue({ ok: true, data: invite });
    renderWithTheme(<InviteForm />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send invite' }));

    expect(await screen.findByText(/Invite sent to ana@example.com/)).toHaveTextContent("backend's terminal");
    expect(createInvite).toHaveBeenCalledWith({ email: 'ana@example.com', role: 'USER' });
    expect(refresh).toHaveBeenCalled();
    expect(screen.getByLabelText('Email')).toHaveValue('');
  });

  it('shows why an invite was refused', async () => {
    vi.mocked(createInvite).mockResolvedValue({
      ok: false,
      error: { status: 409, message: 'An account with this email already exists', issues: [] },
    });
    renderWithTheme(<InviteForm />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send invite' }));
    expect(await screen.findByText('An account with this email already exists')).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('needs an email before calling the backend', () => {
    renderWithTheme(<InviteForm />);
    fireEvent.click(screen.getByRole('button', { name: 'Send invite' }));
    expect(screen.getByText('Enter the email address to invite.')).toBeInTheDocument();
    expect(createInvite).not.toHaveBeenCalled();
  });
});

describe('InviteTable', () => {
  it('lists invites with role, sender and expiry, and marks expired ones', () => {
    renderWithTheme(
      <InviteTable invites={[invite, { ...invite, id: 'i2', email: 'old@example.com', role: 'USER', expired: true, invitedBy: null }]} />,
    );
    expect(screen.getByText('ana@example.com')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('admin@example.com')).toBeInTheDocument();
    expect(screen.getByText('Dec 17, 2026')).toBeInTheDocument();
    expect(screen.getByText('Expired: invite again')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('revokes an invite and refreshes', async () => {
    vi.mocked(revokeInvite).mockResolvedValue({ ok: true, data: null });
    renderWithTheme(<InviteTable invites={[invite]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Revoke the invite for ana@example.com' }));
    await vi.waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(revokeInvite).toHaveBeenCalledWith('i1');
  });

  it('says when there are none', () => {
    renderWithTheme(<InviteTable invites={[]} />);
    expect(screen.getByText('No pending invites.')).toBeInTheDocument();
  });
});
