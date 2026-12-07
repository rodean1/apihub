'use client';

import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { type SubmitEvent, useState } from 'react';
import { createApi, updateApi } from '@/api/actions';
import { unwrapResult } from '@/api/ApiError';
import EndpointRowsField from './EndpointRowsField';
import {
  emptyFormValues,
  fromApiDetail,
  hasErrors,
  LIMITS,
  noErrors,
  saveErrorToFormErrors,
  toApiInput,
  validateForm,
  versionOptions,
} from './helpers';
import { FormActions, FormSection } from './styled';
import type { ApiFormProps, EditableField, EndpointFormRow, FormValues } from './types';

export default function ApiForm(props: ApiFormProps) {
  const { mode, categories, versions } = props;
  const initialApi = props.mode === 'edit' ? props.initialApi : null;
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(() =>
    initialApi ? fromApiDetail(initialApi) : emptyFormValues(versions),
  );
  const [errors, setErrors] = useState(noErrors);
  const [isSaving, setIsSaving] = useState(false);

  const setField = <Field extends EditableField>(field: Field, value: FormValues[Field]) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (field !== 'internal') {
      setErrors((previous) => ({ ...previous, fields: { ...previous.fields, [field]: undefined } }));
    }
  };

  const setEndpoints = (endpoints: EndpointFormRow[]) => {
    setValues((previous) => ({ ...previous, endpoints }));
    // Row indexes shift when a row is removed, so stale row errors would point at the wrong row.
    setErrors((previous) => ({ ...previous, endpoints: {} }));
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm(values);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setIsSaving(true);
    try {
      const input = toApiInput(values);
      const saved = unwrapResult(await (initialApi ? updateApi(initialApi.id, input) : createApi(input)));
      router.push(`/apis/${encodeURIComponent(saved.id)}`);
      router.refresh();
    } catch (error) {
      setErrors(saveErrorToFormErrors(error));
      setIsSaving(false);
    }
  };

  const cancelHref = initialApi ? `/apis/${encodeURIComponent(initialApi.id)}` : '/apis';

  return (
    <Stack component="form" noValidate spacing={3} onSubmit={handleSubmit}>
      <FormSection>
        <Typography variant="h2">Details</Typography>
        <TextField
          label="Name"
          required
          fullWidth
          value={values.name}
          disabled={isSaving}
          error={Boolean(errors.fields.name)}
          helperText={errors.fields.name}
          onChange={(event) => setField('name', event.target.value)}
          slotProps={{ htmlInput: { maxLength: LIMITS.name } }}
        />
        <Autocomplete
          freeSolo
          options={categories}
          inputValue={values.category}
          onInputChange={(_event, value) => setField('category', value)}
          disabled={isSaving}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Category"
              required
              error={Boolean(errors.fields.category)}
              helperText={errors.fields.category}
              slotProps={{ ...params.slotProps, htmlInput: { ...params.slotProps.htmlInput, maxLength: LIMITS.category } }}
            />
          )}
        />
        <TextField
          select
          label="Version"
          required
          value={values.version}
          disabled={isSaving}
          error={Boolean(errors.fields.version)}
          helperText={errors.fields.version ?? 'A name can be used once in each version.'}
          onChange={(event) => setField('version', Number(event.target.value))}
          sx={{ maxWidth: { sm: 280 } }}
        >
          {versionOptions(versions, initialApi?.version ?? values.version).map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Description"
          fullWidth
          multiline
          minRows={3}
          value={values.description}
          disabled={isSaving}
          error={Boolean(errors.fields.description)}
          helperText={errors.fields.description}
          onChange={(event) => setField('description', event.target.value)}
          slotProps={{ htmlInput: { maxLength: LIMITS.description } }}
        />
        <FormControlLabel
          control={
            <Switch
              checked={values.internal}
              disabled={isSaving}
              onChange={(event) => setField('internal', event.target.checked)}
            />
          }
          label="Internal API"
        />
      </FormSection>

      <FormSection>
        <Typography variant="h2">Endpoints</Typography>
        <EndpointRowsField
          rows={values.endpoints}
          errors={errors.endpoints}
          onChange={setEndpoints}
          disabled={isSaving}
        />
      </FormSection>

      {errors.form && <Alert severity="error">{errors.form}</Alert>}

      <FormActions>
        <Button component={NextLink} href={cancelHref} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={isSaving}>
          {isSaving ? 'Saving…' : mode === 'create' ? 'Create API' : 'Save changes'}
        </Button>
      </FormActions>
    </Stack>
  );
}
