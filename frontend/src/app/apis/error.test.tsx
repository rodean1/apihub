import { fireEvent, screen } from '@testing-library/react';
import { renderWithTheme } from '@/test/renderWithTheme';
import CatalogError from './error';

describe('catalog error boundary', () => {
  it('shows the message and retries', () => {
    const retry = vi.fn();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithTheme(
      <CatalogError error={new Error('Could not reach the APIHub backend at http://localhost:4000')} retry={retry} />,
    );
    expect(screen.getByText('Could not reach the APIHub backend at http://localhost:4000')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('handles a thrown value that is not an Error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithTheme(<CatalogError error="boom" retry={() => {}} />);
    expect(screen.getByRole('heading', { name: "Couldn't load APIs" })).toBeInTheDocument();
  });
});
