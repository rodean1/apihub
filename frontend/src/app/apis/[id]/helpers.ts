import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ApiError } from '@/api/ApiError';
import { ApisAPI } from '@/api/services/ApisAPI';
import type { ApiDetail } from '@/lib/types';

/** Loads an API, sending unknown ids to the not-found page. Cached per request (metadata + page). */
export const getApiOrNotFound = cache(async (id: string): Promise<ApiDetail> => {
  try {
    return await ApisAPI.get(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});
