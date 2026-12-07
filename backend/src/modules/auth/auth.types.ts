import type { Role } from '../../generated/prisma/enums.js';

/** The signed-in user as the API exposes it: `id` is the public UUID, and never the password hash. */
export type AuthUser = { id: string; email: string; role: Role };

/** Signed-in users of any role see internal APIs; anonymous visitors don't. */
export const canSeeInternal = (user: AuthUser | undefined) => user !== undefined;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by the authenticate middleware when the request carries a valid token. */
      user?: AuthUser;
    }
  }
}
