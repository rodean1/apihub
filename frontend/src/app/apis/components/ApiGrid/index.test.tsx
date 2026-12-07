import { screen } from '@testing-library/react';
import type { ApiListItem } from '@/lib/types';
import { renderWithTheme } from '@/test/renderWithTheme';
import ApiGrid from '.';

const baseApi: ApiListItem = {
  id: '3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12',
  slug: 'job-execution',
  name: 'Job Execution',
  category: 'Compute',
  description: 'Submit jobs.',
  internal: false,
  version: 1,
  endpointCount: 7,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

describe('ApiGrid', () => {
  it('renders a linked card per API', () => {
    const apis = [baseApi, { ...baseApi, id: '8d0e4b7a-2c1f-4a9e-b3d6-5f7a9c1e2b40', slug: 'files', name: 'Files', category: 'Data', endpointCount: 1, internal: true }];
    renderWithTheme(<ApiGrid version={null} apis={apis} search="" canCreate={false} />);
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/apis/3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12', '/apis/8d0e4b7a-2c1f-4a9e-b3d6-5f7a9c1e2b40']);
    expect(screen.getByText('job-execution')).toBeInTheDocument();
    expect(screen.getByText('Job Execution')).toBeInTheDocument();
    expect(screen.getByText('Compute')).toBeInTheDocument();
    expect(screen.getByText('7 endpoints')).toBeInTheDocument();
    expect(screen.getByText('1 endpoint')).toBeInTheDocument();
    expect(screen.getAllByText('Internal')).toHaveLength(1);
    expect(screen.queryByText(/^by /)).not.toBeInTheDocument();
  });

  it('explains an empty search', () => {
    renderWithTheme(<ApiGrid version={null} apis={[]} search="zzz" canCreate />);
    expect(screen.getByText('No APIs match "zzz"')).toBeInTheDocument();
  });

  it('says which version is empty when filtering by version', () => {
    renderWithTheme(<ApiGrid version={4} apis={[]} search="" canCreate />);
    expect(screen.getByText('No APIs in v4')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'New API' })).not.toBeInTheDocument();
  });

  it('shows each API\'s version on its card', () => {
    renderWithTheme(<ApiGrid version={null} apis={[{ ...baseApi, version: 2 }]} search="" canCreate={false} />);
    expect(screen.getByText('v2')).toBeInTheDocument();
  });

  it('offers admins to create the first API when the catalog is empty', () => {
    renderWithTheme(<ApiGrid version={null} apis={[]} search="" canCreate />);
    expect(screen.getByText('No APIs yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'New API' })).toHaveAttribute('href', '/apis/new');
  });

  it('offers no New API to anyone else', () => {
    renderWithTheme(<ApiGrid version={null} apis={[]} search="" canCreate={false} />);
    expect(screen.getByText('No APIs yet')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'New API' })).not.toBeInTheDocument();
  });
});
