'use client';

import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { T } from '@/lib/theme';
import type { HttpMethod } from '@/lib/types';
import MethodBadge from '../../MethodBadge';
import { HTTP_METHODS, LIMITS, newEndpointRow } from '../helpers';
import type { EndpointFormRow } from '../types';
import { EndpointRemoveCell, EndpointRow, EndpointRowWideCell } from './styled';
import type { EndpointRowsFieldProps } from './types';

export default function EndpointRowsField({ rows, errors, onChange, disabled }: EndpointRowsFieldProps) {
  const updateRow = (key: string, changes: Partial<EndpointFormRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...changes } : row)));

  const removeRow = (key: string) => onChange(rows.filter((row) => row.key !== key));

  return (
    <Stack spacing={2}>
      {rows.length === 0 && (
        <Typography variant="body2" sx={{ color: T.ink3 }}>
          No endpoints yet. Add the first one below.
        </Typography>
      )}
      {rows.map((row, index) => {
        const rowErrors = errors[index] ?? {};
        const position = index + 1;
        return (
          <EndpointRow key={row.key} role="group" aria-label={`Endpoint ${position}`}>
            <TextField
              select
              label="Method"
              size="small"
              value={row.method}
              disabled={disabled}
              onChange={(event) => updateRow(row.key, { method: event.target.value as HttpMethod })}
              slotProps={{ select: { renderValue: (value) => <MethodBadge method={value as HttpMethod} /> } }}
            >
              {HTTP_METHODS.map((method) => (
                <MenuItem key={method} value={method}>
                  <MethodBadge method={method} />
                </MenuItem>
              ))}
            </TextField>
            <EndpointRowWideCell>
              <TextField
                label="Path"
                size="small"
                fullWidth
                required
                placeholder="/jobs/{jobId}"
                value={row.path}
                disabled={disabled}
                error={Boolean(rowErrors.path)}
                helperText={rowErrors.path}
                onChange={(event) => updateRow(row.key, { path: event.target.value })}
                slotProps={{ htmlInput: { maxLength: LIMITS.path }, input: { sx: { fontFamily: T.fontMono } } }}
              />
            </EndpointRowWideCell>
            <EndpointRowWideCell>
              <TextField
                label="Summary"
                size="small"
                fullWidth
                placeholder="Get a job"
                value={row.summary}
                disabled={disabled}
                error={Boolean(rowErrors.summary)}
                helperText={rowErrors.summary}
                onChange={(event) => updateRow(row.key, { summary: event.target.value })}
                slotProps={{ htmlInput: { maxLength: LIMITS.summary } }}
              />
            </EndpointRowWideCell>
            <EndpointRemoveCell>
              <IconButton
                aria-label={`Remove endpoint ${position}`}
                size="small"
                disabled={disabled}
                onClick={() => removeRow(row.key)}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </EndpointRemoveCell>
          </EndpointRow>
        );
      })}
      <Box>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          disabled={disabled || rows.length >= LIMITS.endpoints}
          onClick={() => onChange([...rows, newEndpointRow()])}
        >
          Add endpoint
        </Button>
      </Box>
    </Stack>
  );
}
