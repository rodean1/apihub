import { randomBytes } from 'node:crypto';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { createDb } from './db/client.js';

const db = createDb(env.DATABASE_URL);

// Without AUTH_SECRET (development only; env.ts requires it in production) every restart signs
// tokens with a new key, which signs everybody out.
const authSecret = env.AUTH_SECRET ?? randomBytes(32).toString('hex');
if (!env.AUTH_SECRET) console.warn('AUTH_SECRET is not set: using a random one, so sessions end when the server restarts.');

const app = createApp(db, { authSecret, corsOrigin: env.CORS_ORIGIN, appUrl: env.APP_URL });

const server = app.listen(env.PORT, () => {
  console.log(`APIHub backend listening on http://localhost:${env.PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(() => void db.$disconnect().then(() => process.exit(0)));
  });
}
