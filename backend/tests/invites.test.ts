import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { createApp } from '../src/app.js';
import type { Db } from '../src/db/client.js';
import { createConsoleMailer, type Email } from '../src/lib/mailer.js';
import { agentFor, codeFrom, createTestApp, signIn, TEST_APP_URL } from './helpers/auth.js';
import { createTestDb } from './helpers/testDb.js';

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

describe('POST /api/invites', () => {
  it('emails a code and a sign-up link, and never returns the code', async () => {
    const res = await admin.post('/api/invites').send({ email: ' Ana@Example.com ', role: 'ADMIN' }).expect(201);

    expect(res.body).toEqual({
      id: expect.any(String),
      email: 'ana@example.com',
      role: 'ADMIN',
      expiresAt: expect.any(String),
      expired: false,
      createdAt: expect.any(String),
      invitedBy: 'admin@example.com',
    });
    const days = (Date.parse(res.body.expiresAt) - Date.parse(res.body.createdAt)) / 86_400_000;
    expect(days).toBe(7);

    expect(outbox).toHaveLength(1);
    const [email] = outbox;
    const code = codeFrom(email);
    expect(email.to).toBe('ana@example.com');
    expect(email.text).toContain(`${TEST_APP_URL}/register?email=ana%40example.com&code=${code}`);
    expect(email.text).toContain('as an admin');
    expect(JSON.stringify(res.body)).not.toContain(code);

    const stored = await db.invite.findUniqueOrThrow({ where: { email: 'ana@example.com' } });
    expect(stored.codeHash).not.toContain(code);
  });

  it('makes a USER invite when no role is given', async () => {
    const res = await admin.post('/api/invites').send({ email: 'ana@example.com' }).expect(201);
    expect(res.body.role).toBe('USER');
  });

  it('replaces the invite when the same email is invited again', async () => {
    await admin.post('/api/invites').send({ email: 'ana@example.com' }).expect(201);
    await admin.post('/api/invites').send({ email: 'ana@example.com', role: 'ADMIN' }).expect(201);
    const list = await admin.get('/api/invites').expect(200);
    expect(list.body).toEqual([expect.objectContaining({ email: 'ana@example.com', role: 'ADMIN' })]);
    expect(codeFrom(outbox[0])).not.toBe(codeFrom(outbox[1]));
  });

  it('409s for an email that already has an account, and sends nothing', async () => {
    const res = await admin.post('/api/invites').send({ email: 'ADMIN@example.com' }).expect(409);
    expect(res.body.error).toBe('An account with this email already exists');
    expect(outbox).toEqual([]);
  });

  it('400s on a bad email or role', async () => {
    const res = await admin.post('/api/invites').send({ email: 'nope', role: 'OWNER' }).expect(400);
    expect(res.body.issues.map((i: { path: string }) => i.path).sort()).toEqual(['email', 'role']);
  });
});

describe('GET and DELETE /api/invites', () => {
  it('lists invites newest first, and revokes one so its code stops working', async () => {
    await admin.post('/api/invites').send({ email: 'first@example.com' }).expect(201);
    await new Promise((resolve) => setTimeout(resolve, 5));
    await admin.post('/api/invites').send({ email: 'second@example.com' }).expect(201);

    const list = await admin.get('/api/invites').expect(200);
    expect(list.body.map((i: { email: string }) => i.email)).toEqual(['second@example.com', 'first@example.com']);

    await admin.delete(`/api/invites/${list.body[1].id}`).expect(204);
    await admin.delete(`/api/invites/${list.body[1].id}`).expect(404);
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'first@example.com', password: 'long enough', code: codeFrom(outbox[0]) })
      .expect(400);
  });

  it('marks an invite past its expiry as expired, and keeps listing it', async () => {
    await admin.post('/api/invites').send({ email: 'ana@example.com' }).expect(201);
    await db.invite.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    const list = await admin.get('/api/invites').expect(200);
    expect(list.body).toEqual([expect.objectContaining({ email: 'ana@example.com', expired: true })]);
  });

  it('shows who sent an invite as null once their account is deleted', async () => {
    await admin.post('/api/invites').send({ email: 'ana@example.com' }).expect(201);
    await db.user.delete({ where: { email: 'admin@example.com' } });
    const other = agentFor(app, await signIn(app, db, 'ADMIN', 'other@example.com'));
    const list = await other.get('/api/invites').expect(200);
    expect(list.body[0].invitedBy).toBeNull();
  });
});

describe('only admins manage invites', () => {
  it('401s anonymously and 403s for users', async () => {
    const user = agentFor(app, await signIn(app, db, 'USER'));
    await request(app).get('/api/invites').expect(401);
    await request(app).post('/api/invites').send({ email: 'ana@example.com' }).expect(401);
    await user.get('/api/invites').expect(403);
    await user.post('/api/invites').send({ email: 'ana@example.com' }).expect(403);
    await user.delete('/api/invites/anything').expect(403);
    expect(outbox).toEqual([]);
  });
});

describe('the console mailer', () => {
  it('prints the email instead of sending it', async () => {
    const print = vi.fn();
    await createConsoleMailer(print).send({ to: 'ana@example.com', subject: 'Hello', text: 'Line one\nLine two' });
    const printed = print.mock.calls.map((args) => args.join(' ')).join('\n');
    expect(printed).toMatch(/To: +ana@example.com/);
    expect(printed).toContain('Subject: Hello');
    expect(printed).toContain('Line one\nLine two');
  });
});
