import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import axios from '@/api/axios';

/** Stands in for the network under the shared axios instance. Call installMockAdapter() in a test file. */
export const adapter = vi.fn<AxiosAdapter>();

export function installMockAdapter() {
  beforeEach(() => {
    adapter.mockReset();
    axios.defaults.adapter = adapter;
  });
}

/** Answers the next request the way the real adapters do: a failing status rejects. */
export function respond(status: number, data: unknown) {
  adapter.mockImplementation(async (config: InternalAxiosRequestConfig) => {
    const response = { data, status, statusText: '', headers: {}, config };
    if (status < 300) return response;
    throw new AxiosError('Request failed', AxiosError.ERR_BAD_RESPONSE, config, null, response);
  });
}

/** The config of the first request sent. */
export const sentConfig = () => adapter.mock.calls[0][0];
