import { randomBytes } from 'node:crypto';
import type { Db } from '../../db/client.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { conflict, notFound } from '../../lib/httpError.js';
import type { Mailer } from '../../lib/mailer.js';
import { hashInviteCode } from '../auth/auth.service.js';
import type { CreateInviteInput } from './invites.validation.js';

export const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const listFields = {
  uuid: true,
  email: true,
  role: true,
  expiresAt: true,
  createdAt: true,
  invitedBy: { select: { email: true } },
} satisfies Prisma.InviteSelect;

type InviteRow = Prisma.InviteGetPayload<{ select: typeof listFields }>;

/** The code is never part of this: it exists only in the email. */
const toInvite = ({ uuid, invitedBy, ...invite }: InviteRow, now: Date) => ({
  id: uuid,
  ...invite,
  expired: invite.expiresAt <= now,
  invitedBy: invitedBy?.email ?? null,
});

export type InvitesServiceOptions = {
  mailer: Mailer;
  /** The frontend's address, for the sign-up link in the email. */
  appUrl: string;
  now?: () => Date;
};

export function createInvitesService(db: Db, { mailer, appUrl, now = () => new Date() }: InvitesServiceOptions) {
  const signUpLink = (email: string, code: string) => {
    const url = new URL('/register', appUrl);
    url.search = new URLSearchParams({ email, code }).toString();
    return url.toString();
  };

  return {
    /** Every invite not yet used or revoked, newest first. Expired ones stay listed so they can be re-sent. */
    async list() {
      const invites = await db.invite.findMany({ select: listFields, orderBy: { createdAt: 'desc' } });
      return invites.map((invite) => toInvite(invite, now()));
    },

    /**
     * Invites an email address with a fresh code valid for 7 days. Inviting the same address again
     * replaces its invite, so only the newest code works. 409 if the address already has an account.
     */
    async create({ email, role }: CreateInviteInput, invitedByUuid: string) {
      if (await db.user.findUnique({ where: { email }, select: { id: true } })) {
        throw conflict('An account with this email already exists');
      }
      const code = randomBytes(16).toString('base64url');
      const createdAt = now();
      const data = {
        role,
        codeHash: hashInviteCode(code),
        expiresAt: new Date(createdAt.getTime() + INVITE_TTL_MS),
        createdAt,
        invitedBy: { connect: { uuid: invitedByUuid } },
      };
      const invite = await db.invite.upsert({
        where: { email },
        create: { email, ...data },
        update: data,
        select: listFields,
      });

      await mailer.send({
        to: email,
        subject: "You're invited to APIHub",
        text: [
          `You've been invited to APIHub as ${role === 'ADMIN' ? 'an admin' : 'a user'}.`,
          '',
          `Your invite code: ${code}`,
          '',
          `Create your account: ${signUpLink(email, code)}`,
          '',
          `The code works once, for ${email} only, until ${invite.expiresAt.toUTCString()}.`,
        ].join('\n'),
      });
      return toInvite(invite, createdAt);
    },

    async revoke(id: string) {
      const { count } = await db.invite.deleteMany({ where: { uuid: id } });
      if (count === 0) throw notFound(`Invite "${id}"`);
    },
  };
}

export type InvitesService = ReturnType<typeof createInvitesService>;
