import { type RequestHandler, Router } from 'express';
import type { Db } from '../../db/client.js';
import { requireRole } from '../auth/auth.middleware.js';
import { createUsersService } from './users.service.js';
import { UpdateUserInput, UserIdParam } from './users.validation.js';

/** User management. Admin only. */
export function createUsersRouter(db: Db) {
  const service = createUsersService(db);

  const list: RequestHandler = async (_req, res) => {
    res.json(await service.list());
  };

  const update: RequestHandler = async (req, res) => {
    const { id } = UserIdParam.parse(req.params);
    res.json(await service.update(id, UpdateUserInput.parse(req.body), req.user!.id));
  };

  const remove: RequestHandler = async (req, res) => {
    const { id } = UserIdParam.parse(req.params);
    await service.remove(id, req.user!.id);
    res.status(204).end();
  };

  return Router()
    .use(requireRole('ADMIN'))
    .get('/', list) //          → [{ id, email, role, createdAt }]
    .patch('/:id', update) //   { role: USER|ADMIN } → the updated user; 403 for your own account
    .delete('/:id', remove); // → 204; 403 for your own account
}
