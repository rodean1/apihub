import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { createApp } from '../src/app.js';
import type { Db } from '../src/db/client.js';
import type { Email } from '../src/lib/mailer.js';
import { createLoginLimiter } from '../src/lib/loginLimiter.js';
import { createToken, TOKEN_TTL_SECONDS, verifyToken } from '../src/lib/token.js';
import { agentFor, codeFrom, createTestApp, signIn, TEST_PASSWORD, TEST_SECRET } from './helpers/auth.js';
import { createTestDb } from './helpers/testDb.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let db: Db;
let app: ReturnType<typeof createApp>;
let outbox: Email[];
let admin: ReturnType<typeof request.agent>;

beforeEach(async () => {
  db = await createTestDb();
  ({ app, outbox } = createTestApp(db));
  admin = agentFor(app, await signIn(app, db, 'ADMIN'));
});

afterEach(() => db.$disconnect());

/** Invites an email as the admin and returns the code from the email it was sent. */
async function invite(email: string, role: 'USER' | 'ADMIN' = 'USER') {
  await admin.post('/api/invites').send({ email, role }).expect(201);
  return codeFrom(outbox.at(-1));
}

const register = (body: object) => request(app).post('/api/auth/register').send(body);

describe('POST /api/auth/register', () => {
  it('creates an account with the invited role, and signs in', async () => {
    const code = await invite('new@example.com', 'ADMIN');
    const res = await register({ email: '  New@Example.com ', password: TEST_PASSWORD, code }).expect(201);

    expect(res.body.user).toEqual({ id: expect.stringMatching(UUID), email: 'new@example.com', role: 'ADMIN' });
    expect(JSON.stringify(res.body)).not.toContain('scrypt');
    const me = await agentFor(app, res.body.token).get('/api/auth/me').expect(200);
    expect(me.body).toEqual(res.body.user);

    const stored = await db.user.findUniqueOrThrow({ where: { email: 'new@example.com' } });
    expect(stored.password).not.toContain(TEST_PASSWORD);
  });

  it('ignores a role sent at sign-up: the invite decides', async () => {
    const code = await invite('new@example.com', 'USER');
    const res = await register({ email: 'new@example.com', password: TEST_PASSWORD, code, role: 'ADMIN' }).expect(201);
    expect(res.body.user.role).toBe('USER');
  });

  it('uses up the invite, so a code works once', async () => {
    const code = await invite('new@example.com');
    await register({ email: 'new@example.com', password: TEST_PASSWORD, code }).expect(201);
    expect(await db.invite.count()).toBe(0);
    await register({ email: 'new@example.com', password: TEST_PASSWORD, code }).expect(400);
  });

  it('gives one error for a wrong code, another email, or an expired invite', async () => {
    const code = await invite('new@example.com');
    const wrongCode = await register({ email: 'new@example.com', password: TEST_PASSWORD, code: 'nope' }).expect(400);
    const otherEmail = await register({ email: 'other@example.com', password: TEST_PASSWORD, code }).expect(400);
    await db.invite.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    const expired = await register({ email: 'new@example.com', password: TEST_PASSWORD, code }).expect(400);

    expect(wrongCode.body.error).toMatch(/invite code isn't valid/);
    expect(otherEmail.body).toEqual(wrongCode.body);
    expect(expired.body).toEqual(wrongCode.body);
    expect(await db.user.count()).toBe(1); // just the admin
  });

  it('only accepts the newest code when an email is invited twice', async () => {
    const first = await invite('new@example.com');
    const second = await invite('new@example.com');
    await register({ email: 'new@example.com', password: TEST_PASSWORD, code: first }).expect(400);
    await register({ email: 'new@example.com', password: TEST_PASSWORD, code: second }).expect(201);
  });

  it('lets only one of two sign-ups with the same code through', async () => {
    const code = await invite('new@example.com');
    const body = { email: 'new@example.com', password: TEST_PASSWORD, code };
    const statuses = (await Promise.all([register(body), register(body)])).map((r) => r.status).sort();
    expect(statuses).toEqual([201, 400]);
    expect(await db.user.count({ where: { email: 'new@example.com' } })).toBe(1);
  });

  it('400s on a bad email, a short password or no code, naming each field', async () => {
    const res = await register({ email: 'nope', password: 'short' }).expect(400);
    expect(res.body.issues.map((i: { path: string }) => i.path).sort()).toEqual(['code', 'email', 'password']);
  });
});

describe('POST /api/auth/login', () => {
  it('signs in ignoring the case of the email', async () => {
    await signIn(app, db, 'USER');
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'USER@example.com', password: TEST_PASSWORD })
      .expect(200);
    expect(res.body).toEqual({ token: expect.any(String), user: expect.objectContaining({ role: 'USER' }) });
  });

  it('gives the same 401 for a wrong password and an unknown email', async () => {
    await signIn(app, db, 'USER');
    const wrong = await request(app).post('/api/auth/login').send({ email: 'user@example.com', password: 'nope' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'ghost@example.com', password: 'nope' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual({ error: 'Invalid email or password' });
    expect(unknown.body).toEqual(wrong.body);
  });

  it('locks an email after 5 wrong passwords, even for the right one, until the window passes', async () => {
    let now = 0;
    ({ app } = createTestApp(db, { loginLimiter: createLoginLimiter({ now: () => now }) }));
    await signIn(app, db, 'USER');
    const login = (password: string) => request(app).post('/api/auth/login').send({ email: 'user@example.com', password });

    for (let i = 0; i < 5; i++) await login('wrong').expect(401);
    const locked = await login(TEST_PASSWORD).expect(429);
    expect(locked.body.error).toMatch(/Too many wrong passwords/);

    now += 15 * 60_000;
    await login(TEST_PASSWORD).expect(200);
  });
});

describe('GET /api/auth/me', () => {
  it('401s without a valid token', async () => {
    await request(app).get('/api/auth/me').expect(401);
    await agentFor(app, 'garbage').get('/api/auth/me').expect(401);
    const user = await db.user.findFirstOrThrow();
    await agentFor(app, createToken(user.uuid, 'some-other-secret-of-32-characters!')).get('/api/auth/me').expect(401);
  });

  it('reads the role fresh, so a change applies to a token already issued', async () => {
    const token = await signIn(app, db, 'USER');
    await db.user.update({ where: { email: 'user@example.com' }, data: { role: 'ADMIN' } });
    const me = await agentFor(app, token).get('/api/auth/me').expect(200);
    expect(me.body.role).toBe('ADMIN');
  });

  it('401s once the account is deleted', async () => {
    const token = await signIn(app, db, 'USER');
    await db.user.delete({ where: { email: 'user@example.com' } });
    await agentFor(app, token).get('/api/auth/me').expect(401);
  });
});

describe('tokens', () => {
  it('carry the user UUID, expire, and reject tampering', () => {
    const now = Date.now();
    const id = '0b9e4a6c-1111-4222-8333-444455556666';
    const token = createToken(id, TEST_SECRET, now);
    expect(verifyToken(token, TEST_SECRET, now)).toBe(id);
    expect(verifyToken(token, TEST_SECRET, now + TOKEN_TTL_SECONDS * 1000 + 1000)).toBeNull();

    const [, signature] = token.split('.');
    const forged = `${Buffer.from(JSON.stringify({ sub: 'someone-else', exp: 9e9 })).toString('base64url')}.${signature}`;
    expect(verifyToken(forged, TEST_SECRET, now)).toBeNull();
    expect(verifyToken(`${token}.extra`, TEST_SECRET, now)).toBeNull();
  });
});
