'use client';

import AddIcon from '@mui/icons-material/Add';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import WidgetsOutlinedIcon from '@mui/icons-material/WidgetsOutlined';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import NextLink from 'next/link';
import EmptyState from '@/components/EmptyState';
import { formatVersion } from '../../helpers';
import ApiCard from './ApiCard';
import type { ApiGridProps } from './types';

export default function ApiGrid({ apis, search, version, canCreate }: ApiGridProps) {
  if (apis.length === 0) {
    if (version !== null && !search) {
      return (
        <EmptyState
          icon={<SearchOffIcon />}
          title={`No APIs in ${formatVersion(version)}`}
          hint="Pick another version, or All versions."
        />
      );
    }
    return search ? (
      <EmptyState
        icon={<SearchOffIcon />}
        title={`No APIs match "${search}"`}
        hint="Try a different name, id, category or description."
      />
    ) : (
      <EmptyState
        icon={<WidgetsOutlinedIcon />}
        title="No APIs yet"
        hint={canCreate ? 'Add your first API to start the catalog.' : 'APIs appear here once an admin adds them.'}
        action={
          canCreate && (
            <Button component={NextLink} href="/apis/new" variant="contained" startIcon={<AddIcon />}>
              New API
            </Button>
          )
        }
      />
    );
  }

  return (
    <Grid container spacing={2}>
      {apis.map((api) => (
        <Grid key={api.id} size={{ xs: 12, sm: 6, md: 4 }}>
          <ApiCard api={api} />
        </Grid>
      ))}
    </Grid>
  );
}
