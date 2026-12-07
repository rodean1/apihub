import 'server-only';
import type { Invite, InviteInput } from '@/lib/types';
import { apiBaseURL } from '@/shared/constants';
import axios from '../axios';

/** Admin only: the backend answers 401 or 403 to anyone else. */
export class InvitesAPI {
  static baseURL = `${apiBaseURL}/invites`;

  static list(): Promise<Invite[]> {
    return axios.get(InvitesAPI.baseURL);
  }

  /** The backend emails the code (in development, prints the email in its terminal). */
  static create(input: InviteInput): Promise<Invite> {
    return axios.post(InvitesAPI.baseURL, input);
  }

  static revoke(id: string): Promise<void> {
    return axios.delete(`${InvitesAPI.baseURL}/${encodeURIComponent(id)}`);
  }
}
