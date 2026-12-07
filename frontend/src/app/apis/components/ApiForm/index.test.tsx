import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { createApi, updateApi } from '@/api/actions';
import type { ApiDetail, ValidationIssue } from '@/lib/types';
import { renderWithTheme } from '@/test/renderWithTheme';
import ApiForm from '.';

const push = vi.fn();
const refresh = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh }) }));

vi.mock('@/api/actions', () => ({ createApi: vi.fn(), updateApi: vi.fn() }));

/** What an action returns when the backend refuses. */
const failed = (status: number, message: string, issues: ValidationIssue[] = []) =>
  ({ ok: false, error: { status, message, issues } }) as const;

const existingApi: ApiDetail = {
  id: '3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12',
  slug: 'job-execution',
  name: 'Job Execution',
  category: 'Compute',
  description: 'Submit jobs.',
  internal: false,
  version: 1,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  endpoints: [{ method: 'GET', path: '/jobs', summary: 'List jobs' }],
};

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label, { exact: false, selector: 'input,textarea' }), {
    target: { value },
  });

describe('ApiForm', () => {
  beforeEach(() => {
    push.mockReset();
    refresh.mockReset();
    vi.mocked(createApi).mockReset();
    vi.mocked(updateApi).mockReset();
  });

  it('shows validation errors instead of submitting empty', () => {
    renderWithTheme(<ApiForm versions={[1]} mode="create" categories={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Create API' }));
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(createApi).not.toHaveBeenCalled();
  });

  it('creates an API and opens it', async () => {
    vi.mocked(createApi).mockResolvedValue({ ok: true, data: { ...existingApi, id: 'c71a2e9d-0b5f-4c3a-8e6d-9a1b2c3d4e5f', slug: 'test-api' } });
    renderWithTheme(<ApiForm versions={[1]} mode="create" categories={['Compute']} />);
    type('Name', ' Test API ');
    type('Category', 'Compute');
    fireEvent.click(screen.getByRole('button', { name: 'Add endpoint' }));
    const row = screen.getByRole('group', { name: 'Endpoint 1' });
    expect(within(row).getByText('GET')).toBeInTheDocument();
    fireEvent.change(within(row).getByLabelText('Path', { exact: false, selector: 'input' }), {
      target: { value: '/things' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create API' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/apis/c71a2e9d-0b5f-4c3a-8e6d-9a1b2c3d4e5f'));
    expect(createApi).toHaveBeenCalledWith({
      name: 'Test API',
      category: 'Compute',
      description: '',
      internal: false,
      version: 1,
      endpoints: [{ method: 'GET', path: '/things', summary: '' }],
    });
    expect(refresh).toHaveBeenCalled();
  });

  it('creates an API in a new version', async () => {
    vi.mocked(createApi).mockResolvedValue({ ok: true, data: { ...existingApi, version: 3 } });
    renderWithTheme(<ApiForm versions={[1, 2]} mode="create" categories={[]} />);
    const versionField = screen.getByRole('combobox', { name: /Version/ });
    expect(versionField).toHaveTextContent('v2');
    fireEvent.mouseDown(versionField);
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual(['v1', 'v2', 'New version (v3)']);
    fireEvent.click(options[2]);
    type('Name', 'Jobs');
    type('Category', 'Compute');
    fireEvent.click(screen.getByRole('button', { name: 'Create API' }));
    await waitFor(() => expect(createApi).toHaveBeenCalledWith(expect.objectContaining({ name: 'Jobs', version: 3 })));
  });

  it('keeps the API\'s own version selected when editing', () => {
    renderWithTheme(<ApiForm versions={[1, 2]} mode="edit" initialApi={{ ...existingApi, version: 2 }} categories={[]} />);
    expect(screen.getByRole('combobox', { name: /Version/ })).toHaveTextContent('v2');
  });

  it('offers the internal switch', () => {
    renderWithTheme(<ApiForm versions={[1]} mode="create" categories={[]} />);
    expect(screen.getByRole('switch', { name: 'Internal API' })).toBeInTheDocument();
  });

  it('never offers an id field', () => {
    renderWithTheme(<ApiForm versions={[1]} mode="create" categories={[]} />);
    expect(screen.queryByLabelText('ID', { exact: false, selector: 'input' })).not.toBeInTheDocument();
  });

  it('shows a taken name on the name field when creating', async () => {
    vi.mocked(createApi).mockResolvedValue(failed(409, 'That API name is already taken'));
    renderWithTheme(<ApiForm versions={[1]} mode="create" categories={[]} />);
    type('Name', 'X');
    type('Category', 'Compute');
    fireEvent.click(screen.getByRole('button', { name: 'Create API' }));
    const nameField = screen.getByLabelText('Name', { exact: false, selector: 'input' });
    await waitFor(() => expect(nameField).toHaveAccessibleDescription('That API name is already taken'));
  });

  it('shows a taken name on the name field when renaming', async () => {
    vi.mocked(updateApi).mockResolvedValue(failed(409, 'That API name is already taken'));
    renderWithTheme(<ApiForm versions={[1]} mode="edit" initialApi={existingApi} categories={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    const nameField = screen.getByLabelText('Name', { exact: false, selector: 'input' });
    await waitFor(() => expect(nameField).toHaveAccessibleDescription('That API name is already taken'));
  });

  it('opens the API at the same id after a rename, since only the slug changes', async () => {
    vi.mocked(updateApi).mockResolvedValue({ ok: true, data: { ...existingApi, slug: 'job-runner', name: 'Job Runner' } });
    renderWithTheme(<ApiForm versions={[1]} mode="edit" initialApi={existingApi} categories={[]} />);
    type('Name', 'Job Runner');
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/apis/3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12'));
  });

  it('shows server errors on the matching endpoint row', async () => {
    vi.mocked(updateApi).mockResolvedValue(
      failed(400, 'Validation failed', [{ path: 'endpoints.0.path', message: 'Server says no' }]),
    );
    renderWithTheme(<ApiForm versions={[1]} mode="edit" initialApi={existingApi} categories={['Compute']} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    const row = screen.getByRole('group', { name: 'Endpoint 1' });
    expect(await within(row).findByText('Server says no')).toBeInTheDocument();
    expect(updateApi).toHaveBeenCalledWith('3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12', {
      name: 'Job Execution',
      category: 'Compute',
      description: 'Submit jobs.',
      internal: false,
      version: 1,
      endpoints: [{ method: 'GET', path: '/jobs', summary: 'List jobs' }],
    });
  });

  it('disables submit while saving', async () => {
    vi.mocked(updateApi).mockReturnValue(new Promise(() => {}));
    renderWithTheme(<ApiForm versions={[1]} mode="edit" initialApi={existingApi} categories={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('button', { name: 'Saving…' })).toBeDisabled();
  });

  it('cancels back to the API in edit mode', () => {
    renderWithTheme(<ApiForm versions={[1]} mode="edit" initialApi={existingApi} categories={[]} />);
    expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/apis/3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12');
  });

  it('removes an endpoint row', () => {
    renderWithTheme(<ApiForm versions={[1]} mode="edit" initialApi={existingApi} categories={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove endpoint 1' }));
    expect(screen.queryByRole('group', { name: 'Endpoint 1' })).not.toBeInTheDocument();
  });

  it('shows a server error that is not about a field above the actions', async () => {
    vi.mocked(createApi).mockResolvedValue(failed(413, 'Request body is too large'));
    renderWithTheme(<ApiForm versions={[1]} mode="create" categories={[]} />);
    type('Name', 'X');
    type('Category', 'Compute');
    fireEvent.click(screen.getByRole('button', { name: 'Create API' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Request body is too large');
  });
});
