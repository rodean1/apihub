import { z } from 'zod';
import { Role } from '../../generated/prisma/enums.js';
import { Email } from '../auth/auth.validation.js';

/** POST body: who to invite and the role their account will get. */
export const CreateInviteInput = z.object({ email: Email, role: z.enum(Role).default('USER') });

export const InviteIdParam = z.object({ id: z.string().min(1) });

export type CreateInviteInput = z.infer<typeof CreateInviteInput>;
