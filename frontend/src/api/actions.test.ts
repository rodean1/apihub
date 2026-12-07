import { redirect } from 'next/navigation';
import { setSessionCookie } from '@/lib/session';
import { signIn, signUp } from './actions';
import { ApiError } from './ApiError';
import { AuthAPI } from './services/AuthAPI';

vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('@/lib/session', () => ({ setSessionCookie: vi.fn(), clearSessionCookie: vi.fn() }));
vi.mock('./services/AuthAPI', () => ({ AuthAPI: { login: vi.fn(), register: vi.fn() } }));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};

const session = { token: 'the-token', user: { id: 'u1', email: 'ana@example.com', role: 'USER' as const } };

beforeEach(() => {
  vi.clearAllMocks();
});

describe('signIn', () => {
  it('stores the token in the session cookie and goes to the catalog', async () => {
    vi.mocked(AuthAPI.login).mockResolvedValue(session);
    await signIn({ email: '' }, form({ email: ' ana@example.com ', password: 'pw' }));
    expect(AuthAPI.login).toHaveBeenCalledWith({ email: 'ana@example.com', password: 'pw' });
    expect(setSessionCookie).toHaveBeenCalledWith('the-token');
    expect(redirect).toHaveBeenCalledWith('/apis');
  });

  it('returns the backend message, keeping the email, and sets no cookie', async () => {
    vi.mocked(AuthAPI.login).mockRejectedValue(new ApiError(401, 'Invalid email or password'));
    const state = await signIn({ email: '' }, form({ email: 'ana@example.com', password: 'nope' }));
    expect(state).toEqual({ email: 'ana@example.com', error: 'Invalid email or password' });
    expect(setSessionCookie).not.toHaveBeenCalled();
  });

  it('asks for both fields without calling the backend', async () => {
    const state = await signIn({ email: '' }, form({ email: 'ana@example.com' }));
    expect(state.error).toBe('Enter your email and password.');
    expect(AuthAPI.login).not.toHaveBeenCalled();
  });
});

describe('signUp', () => {
  it('registers with the invite code and signs in', async () => {
    vi.mocked(AuthAPI.register).mockResolvedValue(session);
    await signUp({ email: '' }, form({ email: 'ana@example.com', code: ' abc ', password: 'long enough' }));
    expect(AuthAPI.register).toHaveBeenCalledWith({ email: 'ana@example.com', code: 'abc', password: 'long enough' });
    expect(setSessionCookie).toHaveBeenCalledWith('the-token');
    expect(redirect).toHaveBeenCalledWith('/apis');
  });

  it('names fields the way the form labels them', async () => {
    vi.mocked(AuthAPI.register).mockRejectedValue(
      new ApiError(400, 'Validation failed', [{ path: 'password', message: 'password must be at least 8 characters' }]),
    );
    const state = await signUp({ email: '' }, form({ email: 'ana@example.com', code: 'abc', password: 'short' }));
    expect(state).toEqual({ email: 'ana@example.com', code: 'abc', error: 'Password must be at least 8 characters' });
  });

  it('needs the invite code', async () => {
    const state = await signUp({ email: '' }, form({ email: 'ana@example.com', password: 'long enough' }));
    expect(state.error).toBe('Enter your email, invite code and a password.');
    expect(AuthAPI.register).not.toHaveBeenCalled();
  });
});
