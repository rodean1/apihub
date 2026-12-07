import { type RequestHandler, Router } from 'express';
import { requireRole } from '../auth/auth.middleware.js';
import type { InvitesService } from './invites.service.js';
import { CreateInviteInput, InviteIdParam } from './invites.validation.js';

/** Invites. Admin only. */
export function createInvitesRouter(service: InvitesService) {
  const list: RequestHandler = async (_req, res) => {
    res.json(await service.list());
  };

  const create: RequestHandler = async (req, res) => {
    res.status(201).json(await service.create(CreateInviteInput.parse(req.body), req.user!.id));
  };

  const revoke: RequestHandler = async (req, res) => {
    await service.revoke(InviteIdParam.parse(req.params).id);
    res.status(204).end();
  };

  return Router()
    .use(requireRole('ADMIN'))
    .get('/', list) //          → [{ id, email, role, expiresAt, expired, createdAt, invitedBy }]
    .post('/', create) //       { email, role? } → 201 the invite; the code goes only to the email
    .delete('/:id', revoke); // → 204
}
