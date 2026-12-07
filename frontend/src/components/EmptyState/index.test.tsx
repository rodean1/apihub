import { screen } from '@testing-library/react';
import { renderWithTheme } from '@/test/renderWithTheme';
import EmptyState from '.';

describe('EmptyState', () => {
  it('shows the title and hint', () => {
    renderWithTheme(<EmptyState icon={<span />} title="Nothing here" hint="Try again later" />);
    expect(screen.getByRole('heading', { name: 'Nothing here' })).toBeInTheDocument();
    expect(screen.getByText('Try again later')).toBeInTheDocument();
  });

  it('renders the action when given', () => {
    renderWithTheme(<EmptyState icon={<span />} title="Nothing here" action={<button>Create</button>} />);
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument();
  });

  it('renders no hint element when hint is missing', () => {
    const { container } = renderWithTheme(<EmptyState icon={<span />} title="Nothing here" />);
    expect(container.querySelectorAll('p')).toHaveLength(0);
  });

  it('can render its title as the page h1', () => {
    renderWithTheme(<EmptyState icon={<span />} title="Not found" titleComponent="h1" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Not found' })).toBeInTheDocument();
  });
});
