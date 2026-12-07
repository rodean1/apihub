import type { RequestHandler } from 'express';
import type { Role } from '../../generated/prisma/enums.js';
import { forbidden, unauthorized } from '../../lib/httpError.js';
import type { AuthService } from './auth.service.js';

/**
 * Reads an optional "Authorization: Bearer <token>" header into req.user. A missing, expired or
 * forged token leaves the request anonymous rather than failing it, so public routes keep working.
 */
export function authenticate(service: AuthService): RequestHandler {
  return async (req, _res, next) => {
    const match = /^Bearer\s+(\S+)$/i.exec(req.get('authorization') ?? '');
    if (match) req.user = (await service.userForToken(match[1])) ?? undefined;
    next();
  };
}

export const requireUser: RequestHandler = (req, _res, next) => {
  next(req.user ? undefined : unauthorized());
};

/** 401 when signed out, 403 when signed in without one of the roles. */
export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(unauthorized());
    next(roles.includes(req.user.role) ? undefined : forbidden('You do not have permission to do that'));
  };
