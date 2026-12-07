import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { createApp } from '../src/app.js';
import type { Db } from '../src/db/client.js';
import { createUsersService } from '../src/modules/users/users.service.js';
import { agentFor, createTestApp, signIn } from './helpers/auth.js';
import { createTestDb } from './helpers/testDb.js';

let db: Db;
let app: ReturnType<typeof createApp>;
let admin: ReturnType<typeof request.agent>;
let userToken: string;

beforeEach(async () => {
  db = await createTestDb();
  ({ app } = createTestApp(db));
  admin = agentFor(app, await signIn(app, db, 'ADMIN'));
  userToken = await signIn(app, db, 'USER');
});

afterEach(() => db.$disconnect());

const idOf = async (email: string) => (await db.user.findUniqueOrThrow({ where: { email } })).uuid;

describe('GET /api/users', () => {
  it('lists users by email with their UUIDs, and no password hashes', async () => {
    const res = await admin.get('/api/users').expect(200);
    expect(res.body).toEqual([
      { id: await idOf('admin@example.com'), email: 'admin@example.com', role: 'ADMIN', createdAt: expect.any(String) },
      { id: await idOf('user@example.com'), email: 'user@example.com', role: 'USER', createdAt: expect.any(String) },
    ]);
  });
});

describe('PATCH /api/users/:id', () => {
  it('changes a role, which applies to the token the user already has', async () => {
    const res = await admin.patch(`/api/users/${await idOf('user@example.com')}`).send({ role: 'ADMIN' }).expect(200);
    expect(res.body.role).toBe('ADMIN');
    await agentFor(app, userToken).get('/api/users').expect(200);
  });

  it("403s on the admin's own role, so there is always an admin", async () => {
    const res = await admin.patch(`/api/users/${await idOf('admin@example.com')}`).send({ role: 'USER' }).expect(403);
    expect(res.body.error).toBe("You can't change your own role");
  });

  it('400s on an unknown role and 404s on an unknown user', async () => {
    await admin.patch(`/api/users/${await idOf('user@example.com')}`).send({ role: 'OWNER' }).expect(400);
    await admin.patch('/api/users/nobody').send({ role: 'USER' }).expect(404);
  });
});

describe('DELETE /api/users/:id', () => {
  it('deletes a user, which signs them out at once', async () => {
    await admin.delete(`/api/users/${await idOf('user@example.com')}`).expect(204);
    await agentFor(app, userToken).get('/api/auth/me').expect(401);
    await admin.delete('/api/users/nobody').expect(404);
  });

  it("403s on the admin's own account", async () => {
    await admin.delete(`/api/users/${await idOf('admin@example.com')}`).expect(403);
  });
});

// Both admins pass `authenticate` (as admins) before either change is written. Calling the
// service directly reproduces that moment exactly; over HTTP the timing is down to luck.
describe('two admins acting on each other at once', () => {
  let adminId: string;
  let otherId: string;

  beforeEach(async () => {
    await signIn(app, db, 'ADMIN', 'other@example.com');
    adminId = await idOf('admin@example.com');
    otherId = await idOf('other@example.com');
  });

  it('lets only one demotion through, so an admin is left', async () => {
    const users = createUsersService(db);
    const results = await Promise.allSettled([
      users.update(otherId, { role: 'USER' }, adminId),
      users.update(adminId, { role: 'USER' }, otherId),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await db.user.count({ where: { role: 'ADMIN' } })).toBe(1);
  });

  it('lets only one delete through', async () => {
    const users = createUsersService(db);
    const results = await Promise.allSettled([users.remove(otherId, adminId), users.remove(adminId, otherId)]);
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await db.user.count({ where: { role: 'ADMIN' } })).toBe(1);
  });
});

describe('only admins manage users', () => {
  it('401s anonymously and 403s for users', async () => {
    const user = agentFor(app, userToken);
    const adminId = await idOf('admin@example.com');
    await request(app).get('/api/users').expect(401);
    await user.get('/api/users').expect(403);
    await user.patch(`/api/users/${adminId}`).send({ role: 'USER' }).expect(403);
    await user.delete(`/api/users/${adminId}`).expect(403);
  });
});
