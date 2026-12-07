import { ApiError } from '@/api/ApiError';
import type { ApiDetail, ApiInput, ValidationIssue } from '@/lib/types';
import { formatVersion } from '../../helpers';
import type { EndpointFieldName, EndpointFormRow, FieldName, FormErrors, FormValues, VersionOption } from './types';

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

/** Limits mirror backend/src/modules/apis/apis.validation.ts. */
export const LIMITS = {
  name: 100,
  category: 50,
  description: 2000,
  path: 300,
  summary: 300,
  endpoints: 200,
} as const;

const FIELD_NAMES: FieldName[] = ['name', 'category', 'description', 'version'];
const ENDPOINT_FIELD_NAMES: EndpointFieldName[] = ['method', 'path', 'summary'];

export const noErrors = (): FormErrors => ({ fields: {}, endpoints: {} });

export const newEndpointRow = (): EndpointFormRow => ({
  key: crypto.randomUUID(),
  method: 'GET',
  path: '',
  summary: '',
});

/** A new API starts in the newest version in use, or v1 when there are none. */
export const emptyFormValues = (versions: number[] = []): FormValues => ({
  name: '',
  category: '',
  description: '',
  internal: false,
  version: Math.max(1, ...versions),
  endpoints: [],
});

/**
 * The versions in use, plus the API's own version, then one more: "New version (v3)". New versions
 * are always the next number, so there are no gaps or look-alikes such as "v2" and "V2".
 */
export function versionOptions(versions: number[], current: number): VersionOption[] {
  const existing = [...new Set([...versions, current])].sort((first, second) => first - second);
  const next = Math.max(...existing) + 1;
  return [
    ...existing.map((version) => ({ value: version, label: formatVersion(version) })),
    { value: next, label: `New version (${formatVersion(next)})` },
  ];
}

export function fromApiDetail(api: ApiDetail): FormValues {
  return {
    name: api.name,
    category: api.category,
    description: api.description,
    internal: api.internal,
    version: api.version,
    endpoints: api.endpoints.map(({ method, path, summary }) => ({ key: crypto.randomUUID(), method, path, summary })),
  };
}

export function toApiInput(values: FormValues): ApiInput {
  return {
    name: values.name.trim(),
    category: values.category.trim(),
    description: values.description.trim(),
    internal: values.internal,
    version: values.version,
    endpoints: values.endpoints.map(({ method, path, summary }) => ({
      method,
      path: path.trim(),
      summary: summary.trim(),
    })),
  };
}

const tooLong = (label: string, limit: number) => `${label} must be ${limit} characters or fewer`;

export function validateForm(values: FormValues): FormErrors {
  const errors = noErrors();
  const name = values.name.trim();
  const category = values.category.trim();

  if (!name) errors.fields.name = 'Name is required';
  else if (name.length > LIMITS.name) errors.fields.name = tooLong('Name', LIMITS.name);

  if (!category) errors.fields.category = 'Category is required';
  else if (category.length > LIMITS.category) errors.fields.category = tooLong('Category', LIMITS.category);

  if (values.description.trim().length > LIMITS.description) {
    errors.fields.description = tooLong('Description', LIMITS.description);
  }

  if (values.endpoints.length > LIMITS.endpoints) {
    errors.form = `An API can have at most ${LIMITS.endpoints} endpoints`;
  }

  values.endpoints.forEach((row, index) => {
    const path = row.path.trim();
    const rowErrors: FormErrors['endpoints'][number] = {};
    if (!path) rowErrors.path = 'Path is required';
    else if (!path.startsWith('/')) rowErrors.path = 'Path must start with "/"';
    else if (path.length > LIMITS.path) rowErrors.path = tooLong('Path', LIMITS.path);
    if (row.summary.trim().length > LIMITS.summary) rowErrors.summary = tooLong('Summary', LIMITS.summary);
    if (Object.keys(rowErrors).length > 0) errors.endpoints[index] = rowErrors;
  });

  return errors;
}

export const hasErrors = (errors: FormErrors) =>
  Boolean(errors.form) || Object.keys(errors.fields).length > 0 || Object.keys(errors.endpoints).length > 0;

/** Maps backend issue paths ("name", "endpoints.2.path") onto the form; anything else is form-level. */
export function issuesToFormErrors(issues: ValidationIssue[]): FormErrors {
  const errors = noErrors();
  const formMessages: string[] = [];
  for (const issue of issues) {
    const [first, second, third] = issue.path.split('.');
    const rowIndex = Number(second);
    if (FIELD_NAMES.includes(first as FieldName) && second === undefined) {
      errors.fields[first as FieldName] = issue.message;
    } else if (
      first === 'endpoints' &&
      Number.isInteger(rowIndex) &&
      ENDPOINT_FIELD_NAMES.includes(third as EndpointFieldName)
    ) {
      errors.endpoints[rowIndex] = { ...errors.endpoints[rowIndex], [third]: issue.message };
    } else {
      formMessages.push(issue.message);
    }
  }
  if (formMessages.length > 0) errors.form = formMessages.join(' ');
  return errors;
}

/** Turns a failed save into form errors: 409 goes on the name field, 400 issues on their fields. */
export function saveErrorToFormErrors(error: unknown): FormErrors {
  if (error instanceof ApiError) {
    if (error.status === 409) return { ...noErrors(), fields: { name: error.message } };
    if (error.status === 400 && error.issues.length > 0) return issuesToFormErrors(error.issues);
    return { ...noErrors(), form: error.message };
  }
  return { ...noErrors(), form: 'Something went wrong. Try again.' };
}
