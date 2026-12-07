import { readdirSync, readFileSync } from 'node:fs';
import { createDb, type Db } from '../../src/db/client.js';

const MIGRATIONS = new URL('../../prisma/migrations/', import.meta.url);

/** A fresh in-memory database with every migration applied, so tests need no file or CLI step. */
export async function createTestDb(): Promise<Db> {
  const db = createDb(':memory:');
  const folders = readdirSync(MIGRATIONS, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  for (const folder of folders) {
    const sql = readFileSync(new URL(`${folder}/migration.sql`, MIGRATIONS), 'utf8');
    for (const statement of sql.split(/;\s*$/m).map((s) => s.trim()).filter(Boolean)) {
      await db.$executeRawUnsafe(statement);
    }
  }
  return db;
}
