export type AuthFormMode = 'login' | 'register';

export interface AuthFormProps {
  mode: AuthFormMode;
  /** Prefilled from the invite email's sign-up link. */
  initialEmail?: string;
  initialCode?: string;
}
