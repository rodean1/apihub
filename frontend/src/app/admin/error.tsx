'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useEffect } from 'react';
import type { AdminErrorProps } from './types';

export default function AdminError({ error, retry }: AdminErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const detail =
    error instanceof Error && process.env.NODE_ENV !== 'production'
      ? error.message
      : 'Check that the APIHub backend is running, then try again.';

  return (
    <Alert
      severity="error"
      action={
        <Button color="inherit" size="small" onClick={() => retry()}>
          Try again
        </Button>
      }
    >
      <Typography variant="h3" component="h1">
        Couldn&apos;t load this page
      </Typography>
      <Typography variant="body2">{detail}</Typography>
    </Alert>
  );
}
