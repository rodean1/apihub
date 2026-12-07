import { fireEvent, screen, waitFor } from '@testing-library/react';
import { deleteApi } from '@/api/actions';
import { renderWithTheme } from '@/test/renderWithTheme';
import DeleteApiDialog from '.';

const push = vi.fn();
const refresh = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh }) }));

vi.mock('@/api/actions', () => ({ deleteApi: vi.fn() }));

const renderDialog = () =>
  renderWithTheme(<DeleteApiDialog apiId="3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12" apiName="Job Execution" open onClose={() => {}} />);

describe('DeleteApiDialog', () => {
  beforeEach(() => {
    push.mockReset();
    refresh.mockReset();
    vi.mocked(deleteApi).mockReset();
  });

  it('names the API in its title', () => {
    vi.mocked(deleteApi).mockResolvedValue({ ok: true, data: null });
    renderDialog();
    expect(screen.getByRole('heading', { name: 'Delete Job Execution?' })).toBeInTheDocument();
  });

  it('deletes and returns to the catalog', async () => {
    vi.mocked(deleteApi).mockResolvedValue({ ok: true, data: null });
    renderDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/apis'));
    expect(deleteApi).toHaveBeenCalledWith('3f2b8c1e-6a4d-4e2f-9b7a-1c5d8e9f0a12');
    expect(refresh).toHaveBeenCalled();
  });

  it('disables the button while deleting', async () => {
    vi.mocked(deleteApi).mockReturnValue(new Promise(() => {}));
    renderDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByRole('button', { name: 'Deleting…' })).toBeDisabled();
  });

  it('shows the error and stays open on failure', async () => {
    vi.mocked(deleteApi).mockResolvedValue({ ok: false, error: { status: 500, message: 'Internal server error', issues: [] } });
    renderDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Internal server error');
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeEnabled();
  });
});
