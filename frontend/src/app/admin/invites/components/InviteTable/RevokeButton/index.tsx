'use client';

import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { revokeInvite } from '@/api/actions';
import { unwrapResult } from '@/api/ApiError';
import { errorMessage } from '../../../../helpers';
import type { RevokeButtonProps } from '../../types';

export default function RevokeButton({ invite }: RevokeButtonProps) {
  const router = useRouter();
  const [isRevoking, setIsRevoking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRevoke = async () => {
    setIsRevoking(true);
    setError(null);
    try {
      unwrapResult(await revokeInvite(invite.id));
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
      setIsRevoking(false);
    }
  };

  return (
    <Tooltip title={error ?? ''} open={Boolean(error)} placement="left" arrow>
      <Button
        size="small"
        color="error"
        onClick={handleRevoke}
        disabled={isRevoking}
        aria-label={`Revoke the invite for ${invite.email}`}
      >
        {isRevoking ? 'Revoking…' : 'Revoke'}
      </Button>
    </Tooltip>
  );
}
