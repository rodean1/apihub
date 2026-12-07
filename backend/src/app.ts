import cors from 'cors';
import express from 'express';
import type { Db } from './db/client.js';
import type { LoginLimiter } from './lib/loginLimiter.js';
import { createConsoleMailer, type Mailer } from './lib/mailer.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { createApisRouter } from './modules/apis/apis.routes.js';
import { authenticate } from './modules/auth/auth.middleware.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createAuthService } from './modules/auth/auth.service.js';
import { createInvitesRouter } from './modules/invites/invites.routes.js';
import { createInvitesService } from './modules/invites/invites.service.js';
import { createUsersRouter } from './modules/users/users.routes.js';

export type AppOptions = {
  /** Signs session tokens. */
  authSecret: string;
  corsOrigin?: string;
  /** The frontend's address, for links in invite emails. */
  appUrl?: string;
  /** Prints emails to the terminal unless replaced (tests capture them instead). */
  mailer?: Mailer;
  loginLimiter?: LoginLimiter;
};

export function createApp(db: Db, options: AppOptions) {
  const auth = createAuthService(db, options.authSecret, options.loginLimiter);
  const invites = createInvitesService(db, {
    mailer: options.mailer ?? createConsoleMailer(),
    appUrl: options.appUrl ?? 'http://localhost:3000',
  });

  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: options.corsOrigin ?? true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(authenticate(auth)); // sets req.user from a Bearer token; never rejects

  app.use('/api/auth', createAuthRouter(auth));
  app.use('/api/apis', createApisRouter(db));
  app.use('/api/invites', createInvitesRouter(invites));
  app.use('/api/users', createUsersRouter(db));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
