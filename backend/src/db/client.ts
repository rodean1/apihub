import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client.js';

export type Db = PrismaClient;

/**
 * Creates a Prisma client for a SQLite URL such as "file:./data/apihub.db" (relative to the
 * working directory) or ":memory:". It does not migrate: run `npm run db:migrate` for that.
 */
export function createDb(url: string): Db {
  const path = url.replace(/^file:/, '');
  if (path !== ':memory:') mkdirSync(dirname(resolve(path)), { recursive: true });
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}
