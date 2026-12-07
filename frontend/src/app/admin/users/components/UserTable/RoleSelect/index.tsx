'use client';

import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { updateUserRole } from '@/api/actions';
import { unwrapResult } from '@/api/ApiError';
import { isRole, ROLE_LABELS, ROLES } from '@/lib/roles';
import { errorMessage } from '../../../../helpers';
import type { RoleSelectProps } from '../types';

export default function RoleSelect({ user, locked }: RoleSelectProps) {
  const router = useRouter();
  const [role, setRole] = useState(user.role);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (value: string) => {
    if (!isRole(value) || value === role) return;
    const previousRole = role;
    setRole(value);
    setIsSaving(true);
    setError(null);
    try {
      unwrapResult(await updateUserRole(user.id, value));
      router.refresh();
    } catch (caught) {
      setRole(previousRole);
      setError(errorMessage(caught));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <TextField
      select
      size="small"
      fullWidth
      value={role}
      disabled={locked || isSaving}
      error={Boolean(error)}
      helperText={error ?? (locked ? "You can't change your own role" : undefined)}
      onChange={(event) => handleChange(event.target.value)}
      slotProps={{ htmlInput: { 'aria-label': `Role for ${user.email}` } }}
    >
      {ROLES.map((value) => (
        <MenuItem key={value} value={value}>
          {ROLE_LABELS[value]}
        </MenuItem>
      ))}
    </TextField>
  );
}
