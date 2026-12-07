import { screen } from '@testing-library/react';
import { renderWithTheme } from '@/test/renderWithTheme';
import CatalogPagination from '.';

const PARAMS = { search: 'job', sortBy: 'category', order: 'desc', version: null, page: 2 } as const;

describe('CatalogPagination', () => {
  it('renders nothing when everything fits on one page', () => {
    const { container } = renderWithTheme(<CatalogPagination params={{ ...PARAMS, page: 1 }} pageCount={1} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('links each page, keeping the search and sort', () => {
    renderWithTheme(<CatalogPagination params={PARAMS} pageCount={3} />);
    expect(screen.getByRole('link', { name: 'Go to page 1' })).toHaveAttribute(
      'href',
      '/apis?search=job&sortBy=category&order=desc',
    );
    expect(screen.getByRole('link', { name: 'Go to page 3' })).toHaveAttribute(
      'href',
      '/apis?search=job&sortBy=category&order=desc&page=3',
    );
  });

  it('marks the current page', () => {
    renderWithTheme(<CatalogPagination params={PARAMS} pageCount={3} />);
    expect(screen.getByRole('link', { name: 'page 2' })).toHaveAttribute('aria-current', 'page');
  });
});
