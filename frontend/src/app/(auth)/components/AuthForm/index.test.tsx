import { fireEvent, screen, waitFor } from '@testing-library/react';
import { signIn, signUp } from '@/api/actions';
import { renderWithTheme } from '@/test/renderWithTheme';
import AuthForm from '.';

vi.mock('@/api/actions', () => ({ signIn: vi.fn(), signUp: vi.fn() }));

beforeEach(() => {
  vi.mocked(signIn).mockReset();
  vi.mocked(signUp).mockReset();
});

describe('AuthForm', () => {
  it('signs in with email and password, and points to invites for an account', () => {
    renderWithTheme(<AuthForm mode="login" />);
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Invite code/)).not.toBeInTheDocument();
    expect(screen.getByText('No account? Ask an admin for an invite.')).toBeInTheDocument();
  });

  it('asks for the invite code at sign-up, prefilled from the invite link', () => {
    renderWithTheme(<AuthForm mode="register" initialEmail="ana@example.com" initialCode="abc123" />);
    expect(screen.getByLabelText(/Email/)).toHaveValue('ana@example.com');
    expect(screen.getByLabelText(/Invite code/)).toHaveValue('abc123');
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('shows the error the action returns, keeping the email and code', async () => {
    vi.mocked(signUp).mockResolvedValue({
      email: 'ana@example.com',
      code: 'abc123',
      error: "That invite code isn't valid for this email.",
    });
    renderWithTheme(<AuthForm mode="register" initialEmail="ana@example.com" initialCode="abc123" />);
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'long enough' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("That invite code isn't valid for this email.");
    const formData = vi.mocked(signUp).mock.calls[0][1];
    expect(Object.fromEntries(formData)).toEqual({ email: 'ana@example.com', code: 'abc123', password: 'long enough' });
    await waitFor(() => expect(screen.getByLabelText(/Invite code/)).toHaveValue('abc123'));
  });
});
