import type { Invite } from '@/lib/types';

export interface InviteTableProps {
  invites: Invite[];
}

export interface InviteFeedback {
  severity: 'success' | 'error';
  message: string;
}

export interface RevokeButtonProps {
  invite: Invite;
}
