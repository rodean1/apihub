import type { ApiDetail } from '@/lib/types';
import {
  emptyFormValues,
  fromApiDetail,
  hasErrors,
  issuesToFormErrors,
  newEndpointRow,
  toApiInput,
  validateForm,
  versionOptions,
} from './helpers';
import type { FormValues } from './types';

const validValues = (): FormValues => ({ ...emptyFormValues(), name: 'Jobs', category: 'Compute' });

const sampleApi: ApiDetail = {
  id: '3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12',
  slug: 'job-execution',
  name: 'Job Execution',
  category: 'Compute',
  description: 'Submit jobs.',
  internal: true,
  version: 3,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  endpoints: [
    { method: 'GET', path: '/jobs', summary: 'List jobs' },
    { method: 'POST', path: '/jobs', summary: 'Submit a job' },
  ],
};

describe('validateForm', () => {
  it('requires name and category', () => {
    const errors = validateForm(emptyFormValues());
    expect(errors.fields.name).toBe('Name is required');
    expect(errors.fields.category).toBe('Category is required');
  });

  it('accepts valid values', () => {
    expect(hasErrors(validateForm(validValues()))).toBe(false);
  });

  it('flags a path without a leading slash on the right row', () => {
    const values = {
      ...validValues(),
      endpoints: [{ ...newEndpointRow(), path: '/ok' }, { ...newEndpointRow(), path: 'jobs' }],
    };
    const errors = validateForm(values);
    expect(errors.endpoints[1].path).toBe('Path must start with "/"');
    expect(errors.endpoints[0]).toBeUndefined();
  });

  it('requires a path', () => {
    const values = { ...validValues(), endpoints: [newEndpointRow()] };
    expect(validateForm(values).endpoints[0].path).toBe('Path is required');
  });

  it('limits name length', () => {
    const errors = validateForm({ ...validValues(), name: 'x'.repeat(101) });
    expect(errors.fields.name).toBe('Name must be 100 characters or fewer');
  });

  it('limits the number of endpoints', () => {
    const endpoints = Array.from({ length: 201 }, () => ({ ...newEndpointRow(), path: '/x' }));
    expect(validateForm({ ...validValues(), endpoints }).form).toBe('An API can have at most 200 endpoints');
  });
});

describe('issuesToFormErrors', () => {
  it('maps backend issue paths to fields, rows and the form', () => {
    expect(
      issuesToFormErrors([
        { path: 'endpoints.2.path', message: 'm1' },
        { path: 'name', message: 'm2' },
        { path: '', message: 'm3' },
      ]),
    ).toEqual({ fields: { name: 'm2' }, endpoints: { 2: { path: 'm1' } }, form: 'm3' });
  });
});

describe('toApiInput', () => {
  it('trims strings and strips row keys', () => {
    const input = toApiInput({
      ...validValues(),
      name: ' Jobs ',
      endpoints: [{ key: 'k1', method: 'GET', path: ' /jobs ', summary: ' List ' }],
    });
    expect(input).toEqual({
      name: 'Jobs',
      category: 'Compute',
      description: '',
      internal: false,
      version: 1,
      endpoints: [{ method: 'GET', path: '/jobs', summary: 'List' }],
    });
  });

  it('round-trips an API detail', () => {
    const { name, category, description, internal, version, endpoints } = sampleApi;
    expect(toApiInput(fromApiDetail(sampleApi))).toEqual({
      name,
      category,
      description,
      internal,
      version,
      endpoints: endpoints.map(({ method, path, summary }) => ({ method, path, summary })),
    });
  });
});

describe('versions', () => {
  it('starts a new API in the newest version in use, or v1 when there are none', () => {
    expect(emptyFormValues([1, 3, 2]).version).toBe(3);
    expect(emptyFormValues([]).version).toBe(1);
  });

  it('offers each version in use, the API\'s own, and then the next one as a new version', () => {
    expect(versionOptions([2, 1], 1)).toEqual([
      { value: 1, label: 'v1' },
      { value: 2, label: 'v2' },
      { value: 3, label: 'New version (v3)' },
    ]);
    expect(versionOptions([1], 4).map((option) => option.label)).toEqual(['v1', 'v4', 'New version (v5)']);
  });
});
