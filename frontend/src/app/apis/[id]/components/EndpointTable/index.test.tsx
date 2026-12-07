import { screen, within } from '@testing-library/react';
import type { Endpoint } from '@/lib/types';
import { renderWithTheme } from '@/test/renderWithTheme';
import EndpointTable from '.';

const endpoints: Endpoint[] = [
  { method: 'GET', path: '/jobs', summary: 'List jobs' },
  { method: 'DELETE', path: '/jobs/{jobId}', summary: 'Cancel a job' },
];

describe('EndpointTable', () => {
  it('renders a row per endpoint in order', () => {
    renderWithTheme(<EndpointTable endpoints={endpoints} />);
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText('GET')).toBeInTheDocument();
    expect(within(rows[0]).getByText('List jobs')).toBeInTheDocument();
    expect(within(rows[1]).getByText('DELETE')).toBeInTheDocument();
    expect(within(rows[1]).getByText('{jobId}')).toBeInTheDocument();
    expect(rows[1]).toHaveTextContent('/jobs/{jobId}');
  });

  it('shows an empty message with no endpoints', () => {
    renderWithTheme(<EndpointTable endpoints={[]} />);
    expect(screen.getByText('No endpoints yet')).toBeInTheDocument();
  });
});
