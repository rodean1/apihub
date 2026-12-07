import 'server-only';
import axios, { isAxiosError } from 'axios';
import { getSessionToken } from '@/lib/session';
import type { ApiErrorBody } from '@/lib/types';
import { apiBaseURL, REQUEST_TIMEOUT_MS } from '@/shared/constants';
import { ApiError } from './ApiError';

export { ApiError };

function toApiError(error: unknown): unknown {
  if (!isAxiosError<Partial<ApiErrorBody>>(error)) return error;
  if (!error.response) {
    return new ApiError(
      0,
      error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT'
        ? `The APIHub backend at ${apiBaseURL} did not respond in time`
        : `Could not reach the APIHub backend at ${apiBaseURL}`,
    );
  }
  const { status, data } = error.response;
  return new ApiError(status, data?.error ?? `Request failed with status ${status}`, data?.issues ?? []);
}

/**
 * The instance every service uses. It runs on the server only: the browser reaches the backend
 * through Server Actions (./actions.ts), so it never makes a cross-origin call. Its request
 * interceptor signs each call in as the visitor, from their session cookie. Its response
 * interceptor means a call resolves to the response body and rejects with an ApiError, so services
 * and callers deal with neither axios responses nor axios errors.
 */
const instance = axios.create({ timeout: REQUEST_TIMEOUT_MS });

instance.interceptors.request.use(async (config) => {
  const token = await getSessionToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

instance.interceptors.response.use(
  (response) => response.data,
  (error: unknown) => Promise.reject(toApiError(error)),
);

export default instance;
