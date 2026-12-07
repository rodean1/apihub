import { apiBaseURL } from '@/shared/constants';
import { respond, sentConfig, installMockAdapter } from '@/test/mockAdapter';
import { AuthAPI } from './AuthAPI';
import { InvitesAPI } from './InvitesAPI';
import { UsersAPI } from './UsersAPI';

vi.mock('@/lib/session', () => ({ getSessionToken: vi.fn() }));

installMockAdapter();

const user = { id: 'u1', email: 'ana@example.com', role: 'USER' };

describe('AuthAPI', () => {
  it('login posts the credentials and returns the session', async () => {
    respond(200, { token: 't', user });
    await expect(AuthAPI.login({ email: 'ana@example.com', password: 'pw' })).resolves.toEqual({ token: 't', user });
    expect(sentConfig()).toMatchObject({ method: 'post', url: `${apiBaseURL}/auth/login` });
  });

  it('register sends the invite code', async () => {
    respond(201, { token: 't', user });
    await AuthAPI.register({ email: 'ana@example.com', password: 'pw', code: 'abc' });
    expect(sentConfig()).toMatchObject({ method: 'post', url: `${apiBaseURL}/auth/register` });
    expect(JSON.parse(sentConfig().data as string)).toEqual({ email: 'ana@example.com', password: 'pw', code: 'abc' });
  });

  it('me gets the current user', async () => {
    respond(200, user);
    await expect(AuthAPI.me()).resolves.toEqual(user);
    expect(sentConfig()).toMatchObject({ method: 'get', url: `${apiBaseURL}/auth/me` });
  });
});

describe('InvitesAPI', () => {
  it('list gets the invites', async () => {
    respond(200, []);
    await InvitesAPI.list();
    expect(sentConfig()).toMatchObject({ method: 'get', url: `${apiBaseURL}/invites` });
  });

  it('create posts the email and role', async () => {
    respond(201, {});
    await InvitesAPI.create({ email: 'ana@example.com', role: 'ADMIN' });
    expect(sentConfig()).toMatchObject({ method: 'post', url: `${apiBaseURL}/invites` });
    expect(JSON.parse(sentConfig().data as string)).toEqual({ email: 'ana@example.com', role: 'ADMIN' });
  });

  it('revoke deletes by id', async () => {
    respond(204, '');
    await InvitesAPI.revoke('a b');
    expect(sentConfig()).toMatchObject({ method: 'delete', url: `${apiBaseURL}/invites/a%20b` });
  });
});

describe('UsersAPI', () => {
  it('updateRole patches only the role', async () => {
    respond(200, user);
    await UsersAPI.updateRole('u1', 'ADMIN');
    expect(sentConfig()).toMatchObject({ method: 'patch', url: `${apiBaseURL}/users/u1` });
    expect(JSON.parse(sentConfig().data as string)).toEqual({ role: 'ADMIN' });
  });

  it('remove deletes by id', async () => {
    respond(204, '');
    await UsersAPI.remove('u1');
    expect(sentConfig()).toMatchObject({ method: 'delete', url: `${apiBaseURL}/users/u1` });
  });
});
