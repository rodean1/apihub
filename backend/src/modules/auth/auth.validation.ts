import { z } from 'zod';

/** Trimmed and lowercased, so "Ana@Example.com " and "ana@example.com" are one account. */
export const Email = z.string().trim().toLowerCase().pipe(z.email({ error: 'email must be a valid email address' }).max(254));

export const NewPassword = z.string().min(8, { error: 'password must be at least 8 characters' }).max(200);

/** Sign-up needs an invite: the code from the invite email, for the email it was sent to. */
export const RegisterInput = z.object({
  email: Email,
  password: NewPassword,
  code: z.string().trim().min(1, { error: 'code is required' }).max(100),
});

/** Login only checks shape: a wrong length is just a wrong password. */
export const LoginInput = z.object({
  email: Email,
  password: z.string().min(1, { error: 'password is required' }).max(200),
});

export type RegisterInput = z.infer<typeof RegisterInput>;
export type LoginInput = z.infer<typeof LoginInput>;
