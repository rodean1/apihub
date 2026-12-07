import type { Db } from '../../db/client.js';
import { Prisma } from '../../generated/prisma/client.js';
import { forbidden, notFound } from '../../lib/httpError.js';
import type { UpdateUserInput } from './users.validation.js';

const listFields = { uuid: true, email: true, role: true, createdAt: true } satisfies Prisma.UserSelect;

type UserRow = Prisma.UserGetPayload<{ select: typeof listFields }>;

const toUser = ({ uuid, ...user }: UserRow) => ({ id: uuid, ...user });

const isNotFound = (err: unknown) => err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025';

/**
 * Admins can't change their own role or delete themselves, and every change re-checks, inside its
 * transaction, that the admin making it is still an admin. Together these mean an admin is always
 * left: two admins demoting or deleting each other at the same moment can't both succeed, because
 * the transactions run one at a time and the second finds its admin already gone.
 */
export function createUsersService(db: Db) {
  async function asAdmin<T>(actingUserId: string, change: (tx: Prisma.TransactionClient) => Promise<T>) {
    return db.$transaction(async (tx) => {
      const actor = await tx.user.findUnique({ where: { uuid: actingUserId }, select: { role: true } });
      if (actor?.role !== 'ADMIN') throw forbidden('You do not have permission to do that');
      return change(tx);
    });
  }

  return {
    async list() {
      const users = await db.user.findMany({ select: listFields, orderBy: { email: 'asc' } });
      return users.map(toUser);
    },

    async update(id: string, { role }: UpdateUserInput, actingUserId: string) {
      if (id === actingUserId) throw forbidden("You can't change your own role");
      try {
        return toUser(
          await asAdmin(actingUserId, (tx) => tx.user.update({ where: { uuid: id }, data: { role }, select: listFields })),
        );
      } catch (err) {
        if (isNotFound(err)) throw notFound(`User "${id}"`);
        throw err;
      }
    },

    /** Tokens are checked against the database on every request, so the user is signed out at once. */
    async remove(id: string, actingUserId: string) {
      if (id === actingUserId) throw forbidden("You can't delete your own account");
      try {
        await asAdmin(actingUserId, (tx) => tx.user.delete({ where: { uuid: id } }));
      } catch (err) {
        if (isNotFound(err)) throw notFound(`User "${id}"`);
        throw err;
      }
    },
  };
}
