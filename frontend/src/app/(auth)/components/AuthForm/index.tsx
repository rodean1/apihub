'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { useActionState } from 'react';
import { T } from '@/lib/theme';
import { AUTH_FORM_COPY } from './helpers';
import { AuthFormRoot } from './styled';
import type { AuthFormProps } from './types';

export default function AuthForm({ mode, initialEmail = '', initialCode = '' }: AuthFormProps) {
  const copy = AUTH_FORM_COPY[mode];
  const [state, formAction, isPending] = useActionState(copy.action, { email: initialEmail, code: initialCode });

  return (
    // key: remount after a failed attempt, so the fields show what the action handed back.
    <AuthFormRoot key={`${state.email}|${state.code}|${state.error}`} action={formAction} noValidate>
      <Typography variant="h1">{copy.title}</Typography>
      {mode === 'register' && (
        <Typography variant="body2" sx={{ color: T.ink2, mt: -1 }}>
          APIHub is invite-only. Use the email address your invite was sent to.
        </Typography>
      )}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        fullWidth
        defaultValue={state.email}
        disabled={isPending}
      />
      {mode === 'register' && (
        <TextField
          label="Invite code"
          name="code"
          required
          fullWidth
          defaultValue={state.code}
          disabled={isPending}
          slotProps={{ htmlInput: { autoComplete: 'off', spellCheck: false } }}
        />
      )}
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete={copy.passwordAutoComplete}
        required
        fullWidth
        disabled={isPending}
        helperText={mode === 'register' ? 'At least 8 characters.' : undefined}
      />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <Button type="submit" variant="contained" disabled={isPending}>
        {isPending ? copy.pending : copy.submit}
      </Button>
      <Typography variant="body2" sx={{ color: T.ink2 }}>
        {mode === 'login' ? (
          'No account? Ask an admin for an invite.'
        ) : (
          <>
            Already have an account?{' '}
            <Link component={NextLink} href="/login">
              Sign in
            </Link>
          </>
        )}
      </Typography>
    </AuthFormRoot>
  );
}
