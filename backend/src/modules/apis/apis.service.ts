import type { Db } from '../../db/client.js';
import { Prisma } from '../../generated/prisma/client.js';
import { conflict, notFound } from '../../lib/httpError.js';
import { slugify } from '../../lib/slugify.js';
import type { CreateApiInput, EndpointInput, ListApisQuery, UpdateApiInput } from './apis.validation.js';

/** `id` is the API's public UUID. The integer primary key never leaves this file. */
export type ApiListItem = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  internal: boolean;
  version: number;
  endpointCount: number;
  createdAt: string;
  updatedAt: string;
};

/** One page of the list, with the total across every page so a client can show page links. */
export type ApiPage = {
  items: ApiListItem[];
  total: number;
  page: number;
  pageSize: number;
};

/**
 * The list runs as raw SQL because Prisma's orderBy cannot sort SQLite text case-insensitively
 * ("Zebra" would come before "apple"). Only these fixed fragments ever reach ORDER BY.
 */
const ORDER_BY = {
  name: Prisma.sql`a.name COLLATE NOCASE`,
  category: Prisma.sql`a.category COLLATE NOCASE`,
  endpointCount: Prisma.sql`endpointCount`,
  createdAt: Prisma.sql`a.created_at`,
  updatedAt: Prisma.sql`a.updated_at`,
} satisfies Record<ListApisQuery['sortBy'], Prisma.Sql>;

/** Escapes LIKE wildcards so a search for "100%" matches literally. */
const likePattern = (term: string) => `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

/** Everything a client sees of one API. Leaves out both integer ids, which stay internal. */
const detailSelect = {
  uuid: true,
  slug: true,
  name: true,
  category: true,
  description: true,
  internal: true,
  version: true,
  createdAt: true,
  updatedAt: true,
  endpoints: {
    select: { method: true, path: true, summary: true },
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
  },
} satisfies Prisma.ApiSelect;

/** Clients know the UUID as `id`. */
const toApiDetail = ({ uuid, ...api }: Prisma.ApiGetPayload<{ select: typeof detailSelect }>) => ({ id: uuid, ...api });

const toEndpointRows = (list: EndpointInput[]) => list.map((e, position) => ({ ...e, position }));

const isPrismaError = (err: unknown, code: string) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;

const nameTaken = (version: number) => conflict(`That API name is already taken in v${version}`);

/**
 * Names are unique ignoring case (the column is COLLATE NOCASE). toLowerCase folds at least the
 * letters SQLite's NOCASE does, so names equal here are never a clash with each other.
 */
const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** A name with no letters or digits ("日本語", "!!!") slugifies to nothing, so it gets this instead. */
const FALLBACK_SLUG = 'api';

const baseSlug = (name: string) => slugify(name) || FALLBACK_SLUG;

/** The nth slug for a base: "c-tools", then "c-tools-2", "c-tools-3" and so on, within one version. */
const numberedSlug = (base: string, n: number) => (n === 1 ? base : `${base}-${n}`);

export function createApisService(db: Db) {
  /**
   * Runs a write with the first free slug for this name in this version. A taken name is a 409; a
   * taken slug means a different name slugified alike, so it tries the next number. The database's
   * unique constraints decide, so two saves at the same moment can't end up with the same slug.
   */
  async function writeWithFreeSlug<Result>(
    { name, version }: { name: string; version: number },
    write: (slug: string) => Promise<Result>,
  ): Promise<Result> {
    const base = baseSlug(name);
    for (let n = 1; ; n += 1) {
      try {
        return await write(numberedSlug(base, n));
      } catch (err) {
        if (!isPrismaError(err, 'P2002')) throw err;
        // The NOCASE column makes this match the name in any case.
        const clash = await db.api.findUnique({ where: { name_version: { name, version } }, select: { id: true } });
        if (clash) throw nameTaken(version);
      }
    }
  }

  return {
    /** `includeInternal` is false for anonymous visitors, who only see public APIs. */
    async list(
      { search, sortBy, order, version, page, pageSize }: ListApisQuery,
      includeInternal: boolean,
    ): Promise<ApiPage> {
      const pattern = search ? likePattern(search) : undefined;
      const conditions = [
        ...(includeInternal ? [] : [Prisma.sql`a.internal = 0`]),
        ...(version === undefined ? [] : [Prisma.sql`a.version = ${version}`]),
        ...(pattern
          ? [
              Prisma.sql`(a.name LIKE ${pattern} ESCAPE '\\'
                          OR a.slug LIKE ${pattern} ESCAPE '\\'
                          OR a.category LIKE ${pattern} ESCAPE '\\'
                          OR a.description LIKE ${pattern} ESCAPE '\\')`,
            ]
          : []),
      ];
      const where = conditions.length ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}` : Prisma.empty;
      const direction = order === 'desc' ? Prisma.sql`DESC` : Prisma.sql`ASC`;

      // Name and version together are unique, so the order is total and pages never overlap.
      // Two reads, not one transaction: a write landing between them can make the total off by one
      // for this response, which the next request corrects.
      const [rows, [{ total }]] = await Promise.all([
        db.$queryRaw<Record<string, unknown>[]>`
          SELECT a.uuid AS id, a.slug, a.name, a.category, a.description, a.internal, a.version,
                 a.created_at AS createdAt, a.updated_at AS updatedAt,
                 (SELECT count(*) FROM endpoints e WHERE e.api_id = a.id) AS endpointCount
          FROM apis a
          ${where}
          ORDER BY ${ORDER_BY[sortBy]} ${direction}, a.name COLLATE NOCASE ASC, a.version ASC
          LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`,
        db.$queryRaw<{ total: bigint | number }[]>`SELECT count(*) AS total FROM apis a ${where}`,
      ]);

      // Raw queries skip Prisma's type mapping: SQLite gives back 0/1, bigint counts and stored dates.
      const items = rows.map((r) => ({
        id: String(r.id),
        slug: String(r.slug),
        name: String(r.name),
        category: String(r.category),
        description: String(r.description),
        internal: Boolean(Number(r.internal)),
        version: Number(r.version),
        endpointCount: Number(r.endpointCount),
        createdAt: new Date(r.createdAt as string | Date).toISOString(),
        updatedAt: new Date(r.updatedAt as string | Date).toISOString(),
      }));
      return { items, total: Number(total), page, pageSize };
    },

    /** Every category in use, for the form's suggestions; unaffected by paging. */
    async categories(includeInternal: boolean): Promise<string[]> {
      const where = includeInternal ? Prisma.empty : Prisma.sql`WHERE internal = 0`;
      const rows = await db.$queryRaw<{ category: string }[]>`
        SELECT DISTINCT category FROM apis ${where} ORDER BY category COLLATE NOCASE`;
      return rows.map((r) => r.category);
    },

    /** Every version in use, lowest first, for the catalog filter and the form. */
    async versions(includeInternal: boolean): Promise<number[]> {
      const rows = await db.api.findMany({
        where: includeInternal ? {} : { internal: false },
        distinct: ['version'],
        select: { version: true },
        orderBy: { version: 'asc' },
      });
      return rows.map((r) => r.version);
    },

    /**
     * `id` is the public UUID. Anything else, an old slug included, is simply not found. So is an
     * internal API when `includeInternal` is false: a 404 rather than a 401, so anonymous visitors
     * can't tell which ids belong to internal APIs.
     */
    async getById(id: string, includeInternal: boolean) {
      const api = await db.api.findUnique({ where: { uuid: id }, select: detailSelect });
      if (!api || (api.internal && !includeInternal)) throw notFound(`API "${id}"`);
      return toApiDetail(api);
    },

    async create({ endpoints, ...fields }: CreateApiInput) {
      const api = await writeWithFreeSlug(fields, (slug) =>
        db.api.create({
          data: { slug, ...fields, endpoints: { create: toEndpointRows(endpoints) } },
          select: detailSelect,
        }),
      );
      return toApiDetail(api);
    },

    /**
     * Nested writes run in one transaction: the endpoint list is replaced atomically. The id never
     * changes, so the API's URL survives a rename or a move to another version. The slug follows the
     * name; a save that keeps the name (or changes only its case) and the version keeps the slug,
     * numbered or not. A move to another version needs a slug that is free there.
     */
    async update(id: string, { endpoints, ...fields }: UpdateApiInput) {
      const current = await db.api.findUnique({ where: { uuid: id }, select: { name: true, version: true } });
      if (!current) throw notFound(`API "${id}"`);

      const write = (slug?: string) =>
        db.api.update({
          where: { uuid: id },
          data: { slug, ...fields, endpoints: { deleteMany: {}, create: toEndpointRows(endpoints) } },
          select: detailSelect,
        });
      try {
        return toApiDetail(
          await (sameName(current.name, fields.name) && current.version === fields.version
            ? write()
            : writeWithFreeSlug(fields, write)),
        );
      } catch (err) {
        if (isPrismaError(err, 'P2025')) throw notFound(`API "${id}"`);
        // Keeping the slug, only the name can clash: endpoints were checked for duplicates by validation.
        if (isPrismaError(err, 'P2002')) throw nameTaken(fields.version);
        throw err;
      }
    },

    async remove(id: string) {
      try {
        await db.api.delete({ where: { uuid: id } }); // endpoints go with it (onDelete: Cascade)
      } catch (err) {
        if (isPrismaError(err, 'P2025')) throw notFound(`API "${id}"`);
        throw err;
      }
    },

    /** Replaces everything with the given APIs. Used by the seed script and tests. */
    async replaceAll(list: CreateApiInput[]) {
      const usedSlugs = new Set<string>(); // "version slug", as slugs are unique within a version
      const freeSlug = (name: string, version: number) => {
        const base = baseSlug(name);
        let n = 1;
        while (usedSlugs.has(`${version} ${numberedSlug(base, n)}`)) n += 1;
        const slug = numberedSlug(base, n);
        usedSlugs.add(`${version} ${slug}`);
        return slug;
      };

      await db.$transaction([
        db.endpoint.deleteMany(),
        db.api.deleteMany(),
        ...list.map(({ endpoints, ...fields }) =>
          db.api.create({
            data: {
              ...fields,
              slug: freeSlug(fields.name, fields.version),
              endpoints: { create: toEndpointRows(endpoints) },
            },
          }),
        ),
      ]);
    },
  };
}

export type ApisService = ReturnType<typeof createApisService>;
