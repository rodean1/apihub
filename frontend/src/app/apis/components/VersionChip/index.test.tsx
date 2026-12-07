import { screen } from '@testing-library/react';
import { renderWithTheme } from '@/test/renderWithTheme';
import VersionChip from '.';

describe('VersionChip', () => {
  it('shows the version as v<number>, and reads it out in full', () => {
    renderWithTheme(<VersionChip version={2} />);
    expect(screen.getByText('v2')).toBeInTheDocument();
    expect(screen.getByLabelText('Version 2')).toBeInTheDocument();
  });
});
