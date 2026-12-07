import { Router } from 'express';
import type { Db } from '../../db/client.js';
import { requireRole } from '../auth/auth.middleware.js';
import { createApisController } from './apis.controller.js';
import { createApisService } from './apis.service.js';

/** Anyone can read, signed-in users also see internal APIs, and only admins can write. */
export function createApisRouter(db: Db) {
  const c = createApisController(createApisService(db));
  const admin = requireRole('ADMIN');
  return Router()
    .get('/', c.list) // ?search=&sortBy=name|category|endpointCount|createdAt|updatedAt&order=asc|desc&version=&page=&pageSize=
    .get('/categories', c.categories) // before /:id, or "categories" would be taken for an id
    .get('/versions', c.versions) // likewise
    .post('/', admin, c.create)
    .get('/:id', c.get)
    .put('/:id', admin, c.update)
    .delete('/:id', admin, c.remove);
}
