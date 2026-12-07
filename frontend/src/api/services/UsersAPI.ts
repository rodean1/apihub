import 'server-only';
import type { ManagedUser, Role } from '@/lib/types';
import { apiBaseURL } from '@/shared/constants';
import axios from '../axios';

/** Admin only: the backend answers 401 or 403 to anyone else. */
export class UsersAPI {
  static baseURL = `${apiBaseURL}/users`;

  static list(): Promise<ManagedUser[]> {
    return axios.get(UsersAPI.baseURL);
  }

  static updateRole(id: string, role: Role): Promise<ManagedUser> {
    return axios.patch(`${UsersAPI.baseURL}/${encodeURIComponent(id)}`, { role });
  }

  static remove(id: string): Promise<void> {
    return axios.delete(`${UsersAPI.baseURL}/${encodeURIComponent(id)}`);
  }
}
