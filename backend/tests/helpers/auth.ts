import request from 'supertest';
import { createApp, type AppOptions } from '../../src/app.js';
import type { Db } from '../../src/db/client.js';
import type { Role } from '../../src/generated/prisma/enums.js';
import type { Email } from '../../src/lib/mailer.js';
import { createAuthService } from '../../src/modules/auth/auth.service.js';

export const TEST_SECRET = 'test-secret-that-is-at-least-32-characters';
export const TEST_PASSWORD = 'correct horse battery';
export const TEST_APP_URL = 'http://app.test';

/** An app whose emails land in `outbox` instead of the terminal. */
export function createTestApp(db: Db, options: Partial<AppOptions> = {}) {
  const outbox: Email[] = [];
  const app = createApp(db, {
    authSecret: TEST_SECRET,
    appUrl: TEST_APP_URL,
    mailer: { send: async (email) => void outbox.push(email) },
    ...options,
  });
  return { app, outbox };
}

/** Creates a user with the given role, signs in through the API and returns the bearer token. */
export async function signIn(
  app: ReturnType<typeof createApp>,
  db: Db,
  role: Role,
  email = `${role.toLowerCase()}@example.com`,
): Promise<string> {
  await createAuthService(db, TEST_SECRET).upsertUser(email, TEST_PASSWORD, role);
  const res = await request(app).post('/api/auth/login').send({ email, password: TEST_PASSWORD }).expect(200);
  return res.body.token;
}

/** A supertest agent that sends this token with every request. */
export const agentFor = (app: ReturnType<typeof createApp>, token: string) =>
  request.agent(app).set('Authorization', `Bearer ${token}`);

/** The invite code from the email in the outbox, as the person invited would copy it. */
export function codeFrom(email: Email | undefined) {
  const code = /Your invite code: (\S+)/.exec(email?.text ?? '')?.[1];
  if (!code) throw new Error('No invite code in that email');
  return code;
}
