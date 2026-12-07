import { signIn, signUp } from '@/api/actions';
import type { AuthFormMode } from './types';

export const AUTH_FORM_COPY = {
  login: {
    title: 'Sign in',
    submit: 'Sign in',
    pending: 'Signing in…',
    passwordAutoComplete: 'current-password',
    action: signIn,
  },
  register: {
    title: 'Create your account',
    submit: 'Create account',
    pending: 'Creating account…',
    passwordAutoComplete: 'new-password',
    action: signUp,
  },
} as const satisfies Record<AuthFormMode, unknown>;
