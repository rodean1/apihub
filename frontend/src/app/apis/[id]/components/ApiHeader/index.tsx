'use client';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { useState } from 'react';
import { T } from '@/lib/theme';
import CategoryChip from '../../../components/CategoryChip';
import InternalBadge from '../../../components/InternalBadge';
import VersionChip from '../../../components/VersionChip';
import { PageHeader } from '../../../styled';
import DeleteApiDialog from '../DeleteApiDialog';
import { ApiHeaderMeta, Code } from './styled';
import type { ApiHeaderProps } from './types';

export default function ApiHeader({ api, canEdit }: ApiHeaderProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const editHref = `/apis/${encodeURIComponent(api.id)}/edit`;

  return (
    <>
      <Button component={NextLink} href="/apis" size="small" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
        All APIs
      </Button>
      <PageHeader>
        <Box sx={{ minWidth: 0, flex: '1 1 420px' }}>
          <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
            {api.name}
          </Typography>
          <ApiHeaderMeta>
            <Code>{api.slug}</Code>
            <VersionChip version={api.version} />
            <CategoryChip category={api.category} />
            {api.internal && <InternalBadge />}
          </ApiHeaderMeta>
          {api.description && (
            <Typography variant="body1" sx={{ color: T.ink2, mt: 2, maxWidth: 720 }}>
              {api.description}
            </Typography>
          )}
        </Box>
        {canEdit && (
          <Stack direction="row" spacing={1}>
            <Button component={NextLink} href={editHref} variant="outlined" startIcon={<EditOutlinedIcon />}>
              Edit
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteOutlinedIcon />}
              onClick={() => setIsDeleteOpen(true)}
            >
              Delete
            </Button>
          </Stack>
        )}
      </PageHeader>
      {canEdit && (
        <DeleteApiDialog
          apiId={api.id}
          apiName={api.name}
          open={isDeleteOpen}
          onClose={() => setIsDeleteOpen(false)}
        />
      )}
    </>
  );
}
