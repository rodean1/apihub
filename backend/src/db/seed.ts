import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { env } from '../config/env.js';
import { createApisService } from '../modules/apis/apis.service.js';
import { CreateApiInput } from '../modules/apis/apis.validation.js';
import { createDb } from './client.js';

const SeedFile = z.array(CreateApiInput);

const file = resolve(env.SEED_FILE);
const data = SeedFile.parse(JSON.parse(readFileSync(file, 'utf8')));

const db = createDb(env.DATABASE_URL);
try {
  await createApisService(db).replaceAll(data);
  console.log(`Seeded ${data.length} APIs from ${file} into ${env.DATABASE_URL}`);
} finally {
  await db.$disconnect();
}
