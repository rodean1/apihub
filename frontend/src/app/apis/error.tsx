'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useEffect } from 'react';
import type { CatalogErrorProps } from './types';

/** Server error messages are hidden in production builds, so fall back to a hint there. */
function describeError(error: unknown): string {
  if (error instanceof Error && process.env.NODE_ENV !== 'production') return error.message;
  return 'Check that the APIHub backend is running, then try again.';
}

export default function CatalogError({ error, retry }: CatalogErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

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
        Couldn&apos;t load APIs
      </Typography>
      <Typography variant="body2">{describeError(error)}</Typography>
    </Alert>
  );
}
