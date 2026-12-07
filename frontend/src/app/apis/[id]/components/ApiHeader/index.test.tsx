import { screen } from '@testing-library/react';
import type { ApiDetail } from '@/lib/types';
import { renderWithTheme } from '@/test/renderWithTheme';
import ApiHeader from '.';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock('@/api/actions', () => ({ deleteApi: vi.fn() }));

const api: ApiDetail = {
  id: '3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12',
  slug: 'job-execution',
  name: 'Job Execution',
  category: 'Compute',
  description: '',
  internal: false,
  version: 1,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  endpoints: [],
};

describe('ApiHeader', () => {
  it('offers Edit and Delete to admins', () => {
    renderWithTheme(<ApiHeader api={api} canEdit />);
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit' })).toHaveAttribute('href', '/apis/3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12/edit');
  });

  it('offers neither to anyone else', () => {
    renderWithTheme(<ApiHeader api={api} canEdit={false} />);
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('shows the slug, not the id', () => {
    renderWithTheme(<ApiHeader api={api} canEdit={false} />);
    expect(screen.getByText('job-execution')).toBeInTheDocument();
    expect(screen.queryByText('3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12')).not.toBeInTheDocument();
  });
});
