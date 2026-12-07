'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { deleteUser } from '@/api/actions';
import { unwrapResult } from '@/api/ApiError';
import { T } from '@/lib/theme';
import { errorMessage } from '../../../../helpers';
import type { DeleteUserDialogProps } from '../types';

export default function DeleteUserDialog({ user, onClose }: DeleteUserDialogProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (isDeleting) return;
    setError(null);
    onClose();
  };

  const handleDelete = async () => {
    if (!user) return;
    setIsDeleting(true);
    setError(null);
    try {
      unwrapResult(await deleteUser(user.id));
      onClose();
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog
      open={user !== null}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { sx: { borderRadius: T.radiusLg } } }}
    >
      <DialogTitle sx={{ overflowWrap: 'anywhere' }}>Delete {user?.email}?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          They&apos;re signed out at once and can only come back with a new invite. The APIs stay.
        </DialogContentText>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isDeleting}>
          Cancel
        </Button>
        <Button variant="contained" color="error" onClick={handleDelete} disabled={isDeleting}>
          {isDeleting ? 'Deleting…' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
