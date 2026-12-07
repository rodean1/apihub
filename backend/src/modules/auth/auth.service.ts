import { createHash } from 'node:crypto';
import type { Db } from '../../db/client.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { Role } from '../../generated/prisma/enums.js';
import { conflict, HttpError } from '../../lib/httpError.js';
import { createLoginLimiter, type LoginLimiter } from '../../lib/loginLimiter.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import { createToken, verifyToken } from '../../lib/token.js';
import type { AuthUser } from './auth.types.js';
import type { LoginInput, RegisterInput } from './auth.validation.js';

/** Invite codes are stored as SHA-256 hashes. A code is 128 random bits, so a fast hash is enough. */
export const hashInviteCode = (code: string) => createHash('sha256').update(code).digest('hex');

const publicFields = { uuid: true, email: true, role: true } as const;

const toAuthUser = ({ uuid, email, role }: { uuid: string; email: string; role: Role }): AuthUser => ({
  id: uuid,
  email,
  role,
});

const invalidCredentials = () => new HttpError(401, 'Invalid email or password');
/** One message for every way an invite can fail, so it doesn't reveal which emails were invited. */
const invalidInvite = () =>
  new HttpError(400, "That invite code isn't valid for this email. It may have expired or already been used.");
const emailTaken = () => conflict('An account with this email already exists');

const isPrismaError = (err: unknown, code: string) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;

export function createAuthService(db: Db, secret: string, limiter: LoginLimiter = createLoginLimiter()) {
  // Compared against when the email is unknown, so a miss takes as long as a wrong password.
  const dummyHash = hashPassword('not-a-real-password');

  const session = (user: AuthUser) => ({ token: createToken(user.id, secret), user });

  return {
    /**
     * Creates an account from an invite. The invite must be for this email and unexpired; it's
     * deleted in the same transaction, so a code works once even if two sign-ups race.
     */
    async register({ email, password, code }: RegisterInput) {
      const invite = await db.invite.findUnique({ where: { codeHash: hashInviteCode(code) } });
      if (!invite || invite.email !== email || invite.expiresAt <= new Date()) throw invalidInvite();

      const passwordHash = await hashPassword(password);
      try {
        const user = await db.$transaction(async (tx) => {
          // Throws P2025 if another request used the invite first.
          await tx.invite.delete({ where: { id: invite.id } });
          return tx.user.create({ data: { email, password: passwordHash, role: invite.role }, select: publicFields });
        });
        return session(toAuthUser(user));
      } catch (err) {
        if (isPrismaError(err, 'P2025')) throw invalidInvite();
        if (isPrismaError(err, 'P2002')) throw emailTaken();
        throw err;
      }
    },

    async login({ email, password }: LoginInput) {
      limiter.assertAllowed(email);
      const user = await db.user.findUnique({ where: { email } });
      const ok = await verifyPassword(password, user?.password ?? (await dummyHash));
      if (!ok || !user) {
        limiter.recordFailure(email);
        throw invalidCredentials();
      }
      limiter.reset(email);
      return session(toAuthUser(user));
    },

    /** Resolves a bearer token to its user. The role is read fresh, so a role change applies at once. */
    async userForToken(token: string): Promise<AuthUser | null> {
      const uuid = verifyToken(token, secret);
      if (uuid === null) return null;
      const user = await db.user.findUnique({ where: { uuid }, select: publicFields });
      return user ? toAuthUser(user) : null;
    },

    /** Creates a user or resets an existing one's password and role. Used by the user:create script. */
    async upsertUser(email: string, password: string, role: Role): Promise<AuthUser> {
      const hash = await hashPassword(password);
      const user = await db.user.upsert({
        where: { email },
        create: { email, password: hash, role },
        update: { password: hash, role },
        select: publicFields,
      });
      return toAuthUser(user);
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
