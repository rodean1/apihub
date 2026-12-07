import { z } from 'zod';

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

export const EndpointInput = z.object({
  method: z
    .string()
    .trim()
    .toUpperCase()
    .pipe(z.enum(HTTP_METHODS, { error: `method must be one of ${HTTP_METHODS.join(', ')}` })),
  path: z.string().trim().min(1).max(300).startsWith('/', { error: 'path must start with "/"' }),
  summary: z.string().trim().max(300).default(''),
});

const Description = z.string().trim().max(2000);

export const MAX_VERSION = 999;
/** A catalog version: 1, 2, 3 (shown as "v1"). A whole number, never "v2" or "2.1". */
const Version = z.number().int().min(1).max(MAX_VERSION);
/**
 * No two endpoints of one API may share a method and path, ignoring the path's case. The database
 * enforces this too; checking here gives a 400 that names the duplicate instead of a 500.
 */
const EndpointList = z
  .array(EndpointInput)
  .max(200)
  .superRefine((list, ctx) => {
    const seen = new Set<string>();
    list.forEach(({ method, path }, i) => {
      const key = `${method} ${path.toLowerCase()}`;
      if (seen.has(key)) {
        ctx.addIssue({ code: 'custom', path: [i, 'path'], message: `${method} ${path} is listed more than once` });
      }
      seen.add(key);
    });
  });

const ApiFields = z.object({
  name: z.string().trim().min(1, { error: 'name is required' }).max(100),
  category: z.string().trim().min(1, { error: 'category is required' }).max(50),
  description: Description.default(''),
  internal: z.boolean().default(false),
  version: Version.default(1),
  endpoints: EndpointList.default([]),
});

/**
 * POST body. Zod drops keys it doesn't know, so anything else a client sends, such as an `id` or
 * `slug`, is ignored: the database generates the id, and the service makes the slug from the name.
 */
export const CreateApiInput = ApiFields;

/**
 * PUT body: replaces the API's fields and its whole endpoint list. Renaming changes the slug, not the id.
 * `internal` and `endpoints` have no default: a missing one would overwrite stored data, making an
 * internal API public or deleting every endpoint. `version` has none either, or a missing one would
 * quietly move the API to v1. A missing `description` is saved as blank, as on POST, so a client
 * that has no description doesn't have to send an empty one.
 */
export const UpdateApiInput = ApiFields.extend({
  internal: z.boolean(),
  version: Version,
  endpoints: EndpointList,
});

export const SORT_FIELDS = ['name', 'category', 'endpointCount', 'createdAt', 'updatedAt'] as const;

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

export const ListApisQuery = z.object({
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(SORT_FIELDS).default('name'),
  order: z.enum(['asc', 'desc']).default('asc'),
  /** Only APIs in this version; every version when left out. */
  version: z.coerce.number().int().min(1).max(MAX_VERSION).optional(),
  // Query strings are text, so "2" is coerced to 2. A page past the last one is empty, not an error.
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export const ApiIdParam = z.object({ id: z.string().min(1) });

export type EndpointInput = z.infer<typeof EndpointInput>;
export type CreateApiInput = z.infer<typeof CreateApiInput>;
export type UpdateApiInput = z.infer<typeof UpdateApiInput>;
export type ListApisQuery = z.infer<typeof ListApisQuery>;
