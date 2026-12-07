'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useRouter } from 'next/navigation';
import { type SubmitEvent, useState } from 'react';
import { createInvite } from '@/api/actions';
import { unwrapResult } from '@/api/ApiError';
import { isRole, ROLE_LABELS, ROLES } from '@/lib/roles';
import type { Role } from '@/lib/types';
import { errorMessage } from '../../../helpers';
import { InviteFormRoot } from '../styled';
import type { InviteFeedback } from '../types';

export default function InviteForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('USER');
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState<InviteFeedback | null>(null);

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      setFeedback({ severity: 'error', message: 'Enter the email address to invite.' });
      return;
    }
    setIsSending(true);
    setFeedback(null);
    try {
      const invite = unwrapResult(await createInvite({ email, role }));
      setEmail('');
      setRole('USER');
      setFeedback({
        severity: 'success',
        message: `Invite sent to ${invite.email}. Emails aren't really sent yet: it's printed in the backend's terminal.`,
      });
      router.refresh();
    } catch (error) {
      setFeedback({ severity: 'error', message: errorMessage(error) });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <InviteFormRoot onSubmit={handleSubmit} noValidate aria-label="Invite someone">
        <TextField
          label="Email"
          type="email"
          size="small"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={isSending}
          sx={{ flex: '1 1 260px' }}
        />
        <TextField
          select
          label="Role"
          size="small"
          value={role}
          onChange={(event) => isRole(event.target.value) && setRole(event.target.value)}
          disabled={isSending}
          sx={{ width: 140 }}
        >
          {ROLES.map((value) => (
            <MenuItem key={value} value={value}>
              {ROLE_LABELS[value]}
            </MenuItem>
          ))}
        </TextField>
        <Button type="submit" variant="contained" disabled={isSending} sx={{ height: 40 }}>
          {isSending ? 'Sending…' : 'Send invite'}
        </Button>
      </InviteFormRoot>
      {feedback && (
        <Alert severity={feedback.severity} sx={{ mt: 2 }} onClose={() => setFeedback(null)}>
          {feedback.message}
        </Alert>
      )}
    </>
  );
}
