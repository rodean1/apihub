import { notFound } from 'next/navigation';
import { ApiError } from '@/api/ApiError';
import { ApisAPI } from '@/api/services/ApisAPI';
import { getApiOrNotFound } from './helpers';

vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('@/api/services/ApisAPI', () => ({ ApisAPI: { get: vi.fn() } }));

describe('getApiOrNotFound', () => {
  beforeEach(() => {
    vi.mocked(notFound).mockClear();
  });

  it('calls notFound on a 404', async () => {
    vi.mocked(ApisAPI.get).mockRejectedValue(new ApiError(404, 'API "nope" not found'));
    await expect(getApiOrNotFound('nope')).rejects.toThrow('NEXT_NOT_FOUND');
    expect(notFound).toHaveBeenCalledTimes(1);
    expect(ApisAPI.get).toHaveBeenCalledWith('nope');
  });

  it('rethrows other errors', async () => {
    vi.mocked(ApisAPI.get).mockRejectedValue(new ApiError(500, 'Internal server error'));
    await expect(getApiOrNotFound('x')).rejects.toThrow('Internal server error');
    expect(notFound).not.toHaveBeenCalled();
  });
});
