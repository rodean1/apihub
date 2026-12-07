import { z } from 'zod';

const EnvSchema = z
  .object({
    NODE_ENV: z.string().default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    DATABASE_URL: z.string().default('file:./data/apihub.db'),
    CORS_ORIGIN: z.string().default('http://localhost:3000'),
    /** The frontend's address, used for the sign-up link in invite emails. */
    APP_URL: z.url().default('http://localhost:3000'),
    SEED_FILE: z.string().default('../apis.json'),
    /** Signs session tokens. Required in production; in development a random one is used per run. */
    AUTH_SECRET: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.string().min(32, { error: 'AUTH_SECRET must be at least 32 characters' }).optional(),
    ),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.AUTH_SECRET !== undefined, {
    path: ['AUTH_SECRET'],
    error: 'AUTH_SECRET is required when NODE_ENV=production. Generate one with: openssl rand -hex 32',
  });

export type Env = z.infer<typeof EnvSchema>;

/** Parses settings, failing loudly on a bad or missing value. Exported for tests. */
export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = EnvSchema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => `  ${issue.path.join('.')}: ${issue.message}`).join('\n');
    throw new Error(`Invalid backend settings:\n${problems}`);
  }
  return result.data;
}

export const env = parseEnv(process.env);
