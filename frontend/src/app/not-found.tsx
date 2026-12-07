'use client';

import Button from '@mui/material/Button';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';
import NextLink from 'next/link';
import EmptyState from '@/components/EmptyState';

export default function NotFound() {
  return (
    <EmptyState
      icon={<TravelExploreIcon />}
      title="Not found"
      titleComponent="h1"
      hint="That API or page doesn't exist. It may have been deleted."
      action={
        <Button component={NextLink} href="/apis" variant="contained">
          Back to all APIs
        </Button>
      }
    />
  );
}
