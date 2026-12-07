import { screen } from '@testing-library/react';
import { renderWithTheme } from '@/test/renderWithTheme';
import InternalBadge from '.';

describe('InternalBadge', () => {
  it('reads Internal', () => {
    renderWithTheme(<InternalBadge />);
    expect(screen.getByText('Internal')).toBeInTheDocument();
  });
});
