import { parseArgs } from 'node:util';
import { z } from 'zod';
import { env } from '../config/env.js';
import { Role } from '../generated/prisma/enums.js';
import { createAuthService } from '../modules/auth/auth.service.js';
import { Email, NewPassword } from '../modules/auth/auth.validation.js';
import { createDb } from './client.js';

// npm run user:create -- --email admin@example.com --password 'long-password' --role ADMIN
// Creates the user, or resets the password and role of an existing one. This is how the first
// admin gets in; everyone after that is invited from the app.
const { values } = parseArgs({
  options: {
    email: { type: 'string' },
    password: { type: 'string' },
    role: { type: 'string', default: 'USER' },
  },
});
const input = z.object({ email: Email, password: NewPassword, role: z.enum(Role) }).parse(values);

const db = createDb(env.DATABASE_URL);
try {
  // The secret only signs tokens, which this script never issues.
  const user = await createAuthService(db, 'unused').upsertUser(input.email, input.password, input.role);
  console.log(`Saved ${user.email} as ${user.role}`);
} finally {
  await db.$disconnect();
}
