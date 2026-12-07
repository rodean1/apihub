'use client';

import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { TableHeadCell, TableSurface } from '@/components/styled';
import { T } from '@/lib/theme';
import type { ManagedUser } from '@/lib/types';
import { formatDate } from '../../../helpers';
import DeleteUserDialog from './DeleteUserDialog';
import RoleSelect from './RoleSelect';
import type { UserTableProps } from './types';

export default function UserTable({ users, currentUserId }: UserTableProps) {
  const [deleting, setDeleting] = useState<ManagedUser | null>(null);

  return (
    <>
      <TableSurface>
        <Table size="small" aria-label="Users">
          <TableHead>
            <TableRow>
              <TableHeadCell>Email</TableHeadCell>
              <TableHeadCell sx={{ width: 200 }}>Role</TableHeadCell>
              <TableHeadCell sx={{ width: 140 }}>Joined</TableHeadCell>
              <TableHeadCell sx={{ width: 100 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => {
              const isSelf = user.id === currentUserId;
              return (
                <TableRow key={user.id} hover>
                  <TableCell sx={{ overflowWrap: 'anywhere' }}>
                    {user.email}
                    {isSelf && (
                      <Typography component="span" variant="caption" sx={{ color: T.ink3, ml: 1 }}>
                        (you)
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <RoleSelect user={user} locked={isSelf} />
                  </TableCell>
                  <TableCell sx={{ color: T.ink2 }}>{formatDate(user.createdAt)}</TableCell>
                  <TableCell align="right">
                    {!isSelf && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() => setDeleting(user)}
                        aria-label={`Delete ${user.email}`}
                      >
                        Delete
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableSurface>
      <DeleteUserDialog user={deleting} onClose={() => setDeleting(null)} />
    </>
  );
}
