import { defineConfig } from 'prisma/config';

// The Prisma CLI does not read .env by itself.
try {
  process.loadEnvFile();
} catch {
  // No .env file: fall back to the default below.
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx src/db/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? 'file:./data/apihub.db',
  },
});
