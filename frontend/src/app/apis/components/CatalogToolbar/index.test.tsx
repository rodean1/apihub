import { ThemeProvider } from '@mui/material/styles';
import { act, fireEvent, screen, within } from '@testing-library/react';
import theme from '@/lib/theme';
import { renderWithTheme } from '@/test/renderWithTheme';
import CatalogToolbar from '.';

const replace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  usePathname: () => '/apis',
}));

const DEFAULTS = { search: '', sortBy: 'name', order: 'asc', version: null, page: 1 } as const;

describe('CatalogToolbar', () => {
  beforeEach(() => {
    replace.mockReset();
  });

  it('updates the URL once after typing stops', () => {
    vi.useFakeTimers();
    renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={DEFAULTS} />);
    const searchField = screen.getByRole('searchbox', { name: 'Search APIs' });
    fireEvent.change(searchField, { target: { value: 'j' } });
    fireEvent.change(searchField, { target: { value: 'job' } });
    expect(replace).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(300));
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/apis?search=job', { scroll: false });
    vi.useRealTimers();
  });

  it('does not navigate on mount', () => {
    vi.useFakeTimers();
    renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={{ ...DEFAULTS, search: 'job' }} />);
    act(() => vi.advanceTimersByTime(500));
    expect(replace).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('changes the sort field', () => {
    renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={DEFAULTS} />);
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Sort by' }));
    fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Endpoint count' }));
    expect(replace).toHaveBeenCalledWith('/apis?sortBy=endpointCount', { scroll: false });
  });

  it('filters by version, going back to page 1, and back to every version', () => {
    renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={{ ...DEFAULTS, page: 3 }} />);
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Version' }));
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual(['All versions', 'v1', 'v2']);
    fireEvent.click(options[2]);
    expect(replace).toHaveBeenLastCalledWith('/apis?version=2', { scroll: false });
  });

  it('clears the version filter with All versions', () => {
    renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={{ ...DEFAULTS, version: 2 }} />);
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Version' }));
    fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'All versions' }));
    expect(replace).toHaveBeenLastCalledWith('/apis', { scroll: false });
  });

  it('still shows a version from the URL that no API uses', () => {
    renderWithTheme(<CatalogToolbar versions={[1]} initialParams={{ ...DEFAULTS, version: 7 }} />);
    expect(screen.getByRole('combobox', { name: 'Version' })).toHaveTextContent('v7');
  });

  it('toggles the order', () => {
    renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={DEFAULTS} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sort descending' }));
    expect(replace).toHaveBeenCalledWith('/apis?order=desc', { scroll: false });
  });

  it('goes back to page 1 when the search or sort changes', () => {
    vi.useFakeTimers();
    renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={{ ...DEFAULTS, page: 3 }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sort descending' }));
    expect(replace).toHaveBeenLastCalledWith('/apis?order=desc', { scroll: false });
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search APIs' }), { target: { value: 'job' } });
    act(() => vi.advanceTimersByTime(300));
    expect(replace).toHaveBeenLastCalledWith('/apis?search=job', { scroll: false });
  });

  it('labels the order button for the current order', () => {
    renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={{ ...DEFAULTS, order: 'desc' }} />);
    expect(screen.getByRole('button', { name: 'Sort ascending' })).toBeInTheDocument();
  });

  it('does not jump back to the old search when the URL is cleared from outside', () => {
    vi.useFakeTimers();
    const { rerender } = renderWithTheme(<CatalogToolbar versions={[1, 2]} initialParams={{ ...DEFAULTS, search: 'billing' }} />);
    rerender(
      <ThemeProvider theme={theme}>
        <CatalogToolbar versions={[1, 2]} initialParams={{ ...DEFAULTS }} />
      </ThemeProvider>,
    );
    act(() => vi.advanceTimersByTime(500));
    expect(replace).not.toHaveBeenCalled();
    expect(screen.getByRole('searchbox', { name: 'Search APIs' })).toHaveValue('');
    vi.useRealTimers();
  });
});
