import { z } from 'zod';
import { Role } from '../../generated/prisma/enums.js';

export const UserIdParam = z.object({ id: z.string().min(1) });

/** PATCH body: a new role. */
export const UpdateUserInput = z.object({ role: z.enum(Role) });

export type UpdateUserInput = z.infer<typeof UpdateUserInput>;
