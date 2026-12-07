import 'server-only';
import type { AuthUser, Session } from '@/lib/types';
import { apiBaseURL } from '@/shared/constants';
import axios from '../axios';

export class AuthAPI {
  static baseURL = `${apiBaseURL}/auth`;

  static login(input: { email: string; password: string }): Promise<Session> {
    return axios.post(`${AuthAPI.baseURL}/login`, input);
  }

  /** Needs the invite code that was emailed to `email`. */
  static register(input: { email: string; password: string; code: string }): Promise<Session> {
    return axios.post(`${AuthAPI.baseURL}/register`, input);
  }

  /** The user the session cookie belongs to; rejects with a 401 ApiError when there isn't one. */
  static me(): Promise<AuthUser> {
    return axios.get(`${AuthAPI.baseURL}/me`);
  }
}
