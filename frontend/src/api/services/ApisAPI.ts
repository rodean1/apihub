import 'server-only';
import type { ApiDetail, ApiInput, ApiPage, ListApisParams } from '@/lib/types';
import { apiBaseURL } from '@/shared/constants';
import axios from '../axios';

export class ApisAPI {
  static baseURL = `${apiBaseURL}/apis`;

  static list({ search, sortBy, order, version, page, pageSize }: ListApisParams = {}): Promise<ApiPage> {
    return axios.get(ApisAPI.baseURL, {
      params: { search: search || undefined, sortBy, order, version: version ?? undefined, page, pageSize },
    });
  }

  /** Every category in use, sorted, for the form's suggestions. */
  static categories(): Promise<string[]> {
    return axios.get(`${ApisAPI.baseURL}/categories`);
  }

  /** Every version in use, lowest first, for the catalog filter and the form. */
  static versions(): Promise<number[]> {
    return axios.get(`${ApisAPI.baseURL}/versions`);
  }

  static get(id: string): Promise<ApiDetail> {
    return axios.get(`${ApisAPI.baseURL}/${encodeURIComponent(id)}`);
  }

  static create(input: ApiInput): Promise<ApiDetail> {
    return axios.post(ApisAPI.baseURL, input);
  }

  static update(id: string, input: ApiInput): Promise<ApiDetail> {
    return axios.put(`${ApisAPI.baseURL}/${encodeURIComponent(id)}`, input);
  }

  static remove(id: string): Promise<void> {
    return axios.delete(`${ApisAPI.baseURL}/${encodeURIComponent(id)}`);
  }
}
