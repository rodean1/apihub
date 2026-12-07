import { screen } from '@testing-library/react';
import { renderWithTheme } from '@/test/renderWithTheme';
import MethodBadge from '.';

describe('MethodBadge', () => {
  it('shows the method name', () => {
    renderWithTheme(<MethodBadge method="DELETE" />);
    expect(screen.getByText('DELETE')).toBeInTheDocument();
  });
});
