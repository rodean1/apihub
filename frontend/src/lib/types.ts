export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Endpoints have no id of their own: within an API, method and path are unique. */
export interface Endpoint {
  method: HttpMethod;
  path: string;
  summary: string;
}

export interface ApiListItem {
  /** A UUID: what URLs use. It never changes, even when the API is renamed. */
  id: string;
  /** Readable and made from the name, such as "job-execution"; changes with the name. Display only. */
  slug: string;
  name: string;
  category: string;
  description: string;
  internal: boolean;
  /** The catalog version: 1, 2, 3, shown as "v1". A name is unique within a version. */
  version: number;
  endpointCount: number;
  createdAt: string;
  updatedAt: string;
}

export type ApiDetail = Omit<ApiListItem, 'endpointCount'> & {
  endpoints: Endpoint[];
};

export interface EndpointInput {
  method: HttpMethod;
  path: string;
  summary: string;
}

export interface ApiInput {
  name: string;
  category: string;
  description: string;
  internal: boolean;
  version: number;
  endpoints: EndpointInput[];
}

export type SortField = 'name' | 'category' | 'endpointCount' | 'createdAt' | 'updatedAt';

export type SortOrder = 'asc' | 'desc';

export interface ListApisParams {
  search?: string;
  sortBy?: SortField;
  order?: SortOrder;
  /** Only this version; every version when left out or null. */
  version?: number | null;
  /** Counted from 1. */
  page?: number;
  pageSize?: number;
}

/** One page of the catalog. `total` counts every match, across all pages. */
export interface ApiPage {
  items: ApiListItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ValidationIssue {
  path: string;
  message: string;
}

/**
 * What a Server Action returns. A thrown error loses its message on the way to the browser in
 * production builds, and its class always, so actions return failures as plain data instead.
 */
export type ActionResult<Data> =
  | { ok: true; data: Data }
  | { ok: false; error: { status: number; message: string; issues: ValidationIssue[] } };

export interface ApiErrorBody {
  error: string;
  issues?: ValidationIssue[];
}

export type Role = 'USER' | 'ADMIN';

/** The signed-in user. `id` is a UUID. */
export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}

/** What signing in or up returns: the token goes into an httpOnly cookie, never to the browser's JS. */
export interface Session {
  token: string;
  user: AuthUser;
}

/** A pending invite. Its code is never sent here: it exists only in the email. */
export interface Invite {
  id: string;
  email: string;
  role: Role;
  expiresAt: string;
  /** Worked out by the backend, so the page needn't read the clock while rendering. */
  expired: boolean;
  createdAt: string;
  /** The email of the admin who sent it; null once their account is deleted. */
  invitedBy: string | null;
}

export interface InviteInput {
  email: string;
  role: Role;
}

/** A user as the admin users page lists them. */
export interface ManagedUser {
  id: string;
  email: string;
  role: Role;
  createdAt: string;
}

/** Sign-in and sign-up form state: what was typed is kept, so a failed attempt doesn't clear it. */
export interface AuthFormState {
  email: string;
  code?: string;
  error?: string;
}
