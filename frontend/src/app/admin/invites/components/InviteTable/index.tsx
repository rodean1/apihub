'use client';

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { TableHeadCell, TableSurface } from '@/components/styled';
import { ROLE_LABELS } from '@/lib/roles';
import { T } from '@/lib/theme';
import { formatDate } from '../../../helpers';
import type { InviteTableProps } from '../types';
import RevokeButton from './RevokeButton';

export default function InviteTable({ invites }: InviteTableProps) {
  if (invites.length === 0) {
    return (
      <Typography variant="body2" sx={{ color: T.ink2 }}>
        No pending invites.
      </Typography>
    );
  }

  return (
    <TableSurface>
      <Table size="small" aria-label="Pending invites">
        <TableHead>
          <TableRow>
            <TableHeadCell>Email</TableHeadCell>
            <TableHeadCell sx={{ width: 96 }}>Role</TableHeadCell>
            <TableHeadCell sx={{ width: 220 }}>Invited by</TableHeadCell>
            <TableHeadCell sx={{ width: 150 }}>Expires</TableHeadCell>
            <TableHeadCell sx={{ width: 110 }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {invites.map((invite) => {
            const { expired } = invite;
            return (
              <TableRow key={invite.id} hover>
                <TableCell sx={{ overflowWrap: 'anywhere' }}>{invite.email}</TableCell>
                <TableCell>{ROLE_LABELS[invite.role]}</TableCell>
                <TableCell sx={{ color: T.ink2, overflowWrap: 'anywhere' }}>{invite.invitedBy ?? '—'}</TableCell>
                <TableCell sx={{ color: expired ? T.danger : T.ink2 }}>
                  {expired ? 'Expired: invite again' : formatDate(invite.expiresAt)}
                </TableCell>
                <TableCell align="right">
                  <RevokeButton invite={invite} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableSurface>
  );
}
