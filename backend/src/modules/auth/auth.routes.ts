import { type RequestHandler, Router } from 'express';
import { requireUser } from './auth.middleware.js';
import type { AuthService } from './auth.service.js';
import { LoginInput, RegisterInput } from './auth.validation.js';

export function createAuthRouter(service: AuthService) {
  const register: RequestHandler = async (req, res) => {
    res.status(201).json(await service.register(RegisterInput.parse(req.body)));
  };

  const login: RequestHandler = async (req, res) => {
    res.json(await service.login(LoginInput.parse(req.body)));
  };

  const me: RequestHandler = (req, res) => {
    res.json(req.user);
  };

  // Signing out is the frontend forgetting its token: tokens are stateless, so there's no route for it.
  return Router()
    .post('/register', register) // { email, password, code } → 201 { token, user }
    .post('/login', login) //       { email, password } → 200 { token, user }; 429 after 5 wrong passwords
    .get('/me', requireUser, me); // Authorization: Bearer <token> → 200 user
}
