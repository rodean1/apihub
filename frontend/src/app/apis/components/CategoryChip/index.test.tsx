import { screen } from '@testing-library/react';
import { renderWithTheme } from '@/test/renderWithTheme';
import CategoryChip from '.';

describe('CategoryChip', () => {
  it('shows the category', () => {
    renderWithTheme(<CategoryChip category="Compute" />);
    expect(screen.getByText('Compute')).toBeInTheDocument();
  });
});
