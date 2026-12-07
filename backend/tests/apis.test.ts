import { readFileSync } from 'node:fs';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type { Db } from '../src/db/client.js';
import { createApisService } from '../src/modules/apis/apis.service.js';
import { CreateApiInput } from '../src/modules/apis/apis.validation.js';
import { agentFor, createTestApp, signIn } from './helpers/auth.js';
import { createTestDb } from './helpers/testDb.js';

// Parsed the way the seed script parses it, which drops the file's own `id` values.
const seed = CreateApiInput.array().parse(JSON.parse(readFileSync(new URL('../../apis.json', import.meta.url), 'utf8')));

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let db: Db;
let app: ReturnType<typeof createApp>;
/** Signed in as an admin, who can do everything; most tests are about the API, not permissions. */
let api: ReturnType<typeof request.agent>;

beforeEach(async () => {
  db = await createTestDb();
  await createApisService(db).replaceAll(seed);
  app = createTestApp(db).app;
  api = agentFor(app, await signIn(app, db, 'ADMIN'));
});

afterEach(() => db.$disconnect());

/** The URL of an API, found by its slug. Slugs are readable; URLs use the public UUID. */
async function urlOf(slug: string, version = 1) {
  const { uuid } = await db.api.findUniqueOrThrow({ where: { slug_version: { slug, version } }, select: { uuid: true } });
  return `/api/apis/${uuid}`;
}

/** The integer primary key, which only the database and these tests ever see. */
async function internalIdOf(slug: string) {
  return (await db.api.findUniqueOrThrow({ where: { slug_version: { slug, version: 1 } }, select: { id: true } })).id;
}

describe('GET /api/apis', () => {
  it('lists every API with its endpoint count, sorted by name', async () => {
    const res = await api.get('/api/apis?pageSize=100').expect(200);
    expect(res.body).toMatchObject({ total: seed.length, page: 1, pageSize: 100 });
    expect(res.body.items).toHaveLength(seed.length);
    const names = res.body.items.map((a: { name: string }) => a.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    const jobs = res.body.items.find((a: { slug: string }) => a.slug === 'job-execution');
    expect(jobs).toMatchObject({ id: expect.stringMatching(UUID), category: 'Compute', internal: false, endpointCount: 7 });
    expect(jobs).not.toHaveProperty('endpoints');
  });

  it('sends the UUID as the id, and never the integer primary key', async () => {
    const res = await api.get('/api/apis?pageSize=100').expect(200);
    const ids = res.body.items.map((a: { id: string }) => a.id);
    expect(ids.every((id: string) => UUID.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(seed.length);
    expect(Object.keys(res.body).sort()).toEqual(['items', 'page', 'pageSize', 'total']);
    expect(Object.keys(res.body.items[0]).sort()).toEqual(
      ['category', 'createdAt', 'description', 'endpointCount', 'id', 'internal', 'name', 'slug', 'updatedAt', 'version'],
    );
  });

  it('sorts by endpointCount descending', async () => {
    const res = await api.get('/api/apis?sortBy=endpointCount&order=desc&pageSize=100').expect(200);
    const counts = res.body.items.map((a: { endpointCount: number }) => a.endpointCount);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    expect(res.body.items[0].slug).toBe('reports');
  });

  it('searches name, slug, category and description, case-insensitively', async () => {
    const byCategory = await api.get('/api/apis?search=identity').expect(200);
    expect(byCategory.body.items.map((a: { slug: string }) => a.slug).sort()).toEqual(
      ['access-tokens', 'authorization', 'groups', 'users'],
    );
    expect(byCategory.body.total).toBe(4);
    const bySlug = await api.get('/api/apis?search=job-exec').expect(200);
    expect(bySlug.body.items.map((a: { slug: string }) => a.slug)).toEqual(['job-execution']);
    const none = await api.get('/api/apis?search=100%25').expect(200);
    expect(none.body).toEqual({ items: [], total: 0, page: 1, pageSize: 10 });
  });

  it('sorts names case-insensitively and returns the same values as the detail view', async () => {
    await api.post('/api/apis').send({ name: 'apple', category: 'Data', internal: true }).expect(201);
    const res = await api.get('/api/apis?sortBy=name').expect(200);
    const [first, second] = res.body.items;
    expect(first.name).toBe('Access Tokens');
    expect(second).toMatchObject({ name: 'apple', internal: true, endpointCount: 0 });

    const detail = await api.get(`/api/apis/${second.id}`).expect(200);
    expect(second.createdAt).toBe(detail.body.createdAt);
    expect(second.createdAt).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  });

  it('rejects an unknown sort field', async () => {
    const res = await api.get('/api/apis?sortBy=bogus').expect(400);
    expect(res.body.issues[0].path).toBe('sortBy');
  });
});

describe('paging the list', () => {
  const slugsOf = (res: { body: { items: { slug: string }[] } }) => res.body.items.map((a) => a.slug);

  it('returns 10 at a time by default, with the total across every page', async () => {
    const res = await api.get('/api/apis').expect(200);
    expect(res.body).toMatchObject({ total: seed.length, page: 1, pageSize: 10 });
    expect(res.body.items).toHaveLength(10);
  });

  it('splits the sorted list into pages with no gaps or repeats', async () => {
    const all = slugsOf(await api.get('/api/apis?pageSize=100').expect(200));
    const pages = await Promise.all([1, 2, 3].map((page) => api.get(`/api/apis?page=${page}`).expect(200)));
    expect(pages.map((res) => res.body.items.length)).toEqual([10, 10, seed.length - 20]);
    expect(pages.flatMap(slugsOf)).toEqual(all);
  });

  it('pages a search and a sort, not the whole catalog', async () => {
    const res = await api.get('/api/apis?search=identity&sortBy=name&order=desc&pageSize=3&page=2').expect(200);
    expect(res.body).toMatchObject({ total: 4, page: 2, pageSize: 3 });
    expect(slugsOf(res)).toEqual(['access-tokens']);
  });

  it('returns an empty page past the last one, with the real total', async () => {
    const res = await api.get('/api/apis?page=99').expect(200);
    expect(res.body).toEqual({ items: [], total: seed.length, page: 99, pageSize: 10 });
  });

  it('counts only what the caller can see', async () => {
    const res = await request(app).get('/api/apis').expect(200);
    expect(res.body.total).toBe(seed.length - 2);
  });

  it.each(['0', '-1', '1.5', 'two'])('rejects page=%s', async (page) => {
    const res = await api.get(`/api/apis?page=${page}`).expect(400);
    expect(res.body.issues[0].path).toBe('page');
  });

  it.each(['0', '101', 'all'])('rejects pageSize=%s', async (pageSize) => {
    const res = await api.get(`/api/apis?pageSize=${pageSize}`).expect(400);
    expect(res.body.issues[0].path).toBe('pageSize');
  });
});

describe('GET /api/apis/categories', () => {
  it('lists each category once, sorted ignoring case, across every page', async () => {
    await api.post('/api/apis').send({ name: 'Lower', category: 'analytics', internal: false }).expect(201);
    const res = await api.get('/api/apis/categories').expect(200);
    const expected = [...new Set([...seed.map((a) => a.category), 'analytics'])];
    expect(res.body).toHaveLength(expected.length);
    expect(res.body).toEqual([...res.body].sort((a: string, b: string) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
  });

  it("leaves out categories only internal APIs use, for anonymous visitors", async () => {
    await api.post('/api/apis').send({ name: 'Secret', category: 'Hidden', internal: true }).expect(201);
    expect((await api.get('/api/apis/categories').expect(200)).body).toContain('Hidden');
    expect((await request(app).get('/api/apis/categories').expect(200)).body).not.toContain('Hidden');
  });
});

describe('GET /api/apis/:id', () => {
  it('returns the API with its endpoints in order, and no integer ids', async () => {
    const res = await api.get(await urlOf('job-execution')).expect(200);
    expect(res.body).toMatchObject({ id: expect.stringMatching(UUID), slug: 'job-execution' });
    expect(Object.keys(res.body).sort()).toEqual(
      ['category', 'createdAt', 'description', 'endpoints', 'id', 'internal', 'name', 'slug', 'updatedAt', 'version'],
    );
    expect(res.body.endpoints).toHaveLength(7);
    expect(res.body.endpoints[0]).toEqual({ method: 'GET', path: '/jobs', summary: 'List jobs' });
  });

  it('404s for an unknown id', async () => {
    await api.get('/api/apis/nope').expect(404);
    await api.get('/api/apis/00000000-0000-4000-8000-000000000000').expect(404);
  });

  it('does not find an API by its slug or its integer id', async () => {
    await api.get('/api/apis/job-execution').expect(404);
    await api.get(`/api/apis/${await internalIdOf('job-execution')}`).expect(404);
  });
});

describe('create, update, delete', () => {
  const newApi = {
    name: 'Billing Events',
    category: 'Platform',
    description: 'Usage and invoices.',
    endpoints: [{ method: 'get', path: '/invoices', summary: 'List invoices' }],
  };

  it('creates an API with a new UUID and a slug made from its name', async () => {
    const res = await api.post('/api/apis').send(newApi).expect(201);
    expect(res.body).toMatchObject({ id: expect.stringMatching(UUID), slug: 'billing-events', internal: false });
    expect(res.body.endpoints[0].method).toBe('GET');
    expect(res.headers.location).toBe(`/api/apis/${res.body.id}`);
  });

  it('ignores an id or slug sent by the client', async () => {
    const res = await api.post('/api/apis').send({ ...newApi, id: 'chosen-id', slug: 'chosen-slug' }).expect(201);
    expect(res.body).toMatchObject({ id: expect.stringMatching(UUID), slug: 'billing-events' });
    await api.get('/api/apis/chosen-id').expect(404);
  });

  it('409s on a name that is taken', async () => {
    await api.post('/api/apis').send(newApi).expect(201);
    const res = await api.post('/api/apis').send(newApi).expect(409);
    expect(res.body.error).toBe('That API name is already taken in v1');
  });

  it('409s on a name that is taken in another case', async () => {
    await api.post('/api/apis').send(newApi).expect(201);
    const res = await api.post('/api/apis').send({ ...newApi, name: 'BILLING events' }).expect(409);
    expect(res.body.error).toBe('That API name is already taken in v1');
  });

  it('400s on an endpoint listed twice, ignoring the case of its path', async () => {
    const res = await api
      .post('/api/apis')
      .send({ ...newApi, endpoints: [{ method: 'GET', path: '/Invoices' }, { method: 'get', path: '/invoices' }] })
      .expect(400);
    expect(res.body.issues).toEqual([{ path: 'endpoints.1.path', message: 'GET /invoices is listed more than once' }]);
  });

  it('allows one path under different methods, and in different APIs', async () => {
    const endpoints = [{ method: 'GET', path: '/invoices' }, { method: 'POST', path: '/invoices' }];
    await api.post('/api/apis').send({ ...newApi, endpoints }).expect(201);
    await api.post('/api/apis').send({ ...newApi, name: 'Billing Two', endpoints }).expect(201);
  });

  it('400s on bad input', async () => {
    const bad = await api
      .post('/api/apis')
      .send({ name: '', category: 'X', endpoints: [{ method: 'FETCH', path: 'jobs' }] })
      .expect(400);
    expect(bad.body.issues.map((i: { path: string }) => i.path).sort()).toEqual(
      ['endpoints.0.method', 'endpoints.0.path', 'name'],
    );
  });

  it('updates fields and replaces endpoints', async () => {
    const url = await urlOf('health');
    const res = await api
      .put(url)
      .send({ name: 'Health Check', category: 'Platform', description: '', internal: true, version: 1, endpoints: [{ method: 'GET', path: '/ping' }] })
      .expect(200);
    expect(res.body).toMatchObject({ slug: 'health-check', name: 'Health Check', internal: true });
    expect(res.body.endpoints).toEqual([{ method: 'GET', path: '/ping', summary: '' }]);
    await api.put('/api/apis/nope').send({ ...newApi, internal: false, version: 1 }).expect(404);
  });

  it('keeps the id, and so the URL, when an API is renamed; the slug follows the name', async () => {
    const url = await urlOf('files');
    const before = await api.get(url).expect(200);
    const res = await api
      .put(url)
      .send({ name: 'File Store', category: 'Data', description: '', internal: false, version: 1, endpoints: [{ method: 'GET', path: '/f' }] })
      .expect(200);
    expect(res.body).toMatchObject({ id: before.body.id, slug: 'file-store', name: 'File Store' });
    expect((await api.get(url).expect(200)).body.endpoints).toHaveLength(1);
  });

  it('409s when renaming onto a name that is taken, leaving the API as it was', async () => {
    const url = await urlOf('files');
    const before = await api.get(url).expect(200);
    const res = await api
      .put(url)
      .send({ name: 'Health', category: 'Data', description: '', internal: false, version: 1, endpoints: [] })
      .expect(409);
    expect(res.body.error).toBe('That API name is already taken in v1');
    expect((await api.get(url).expect(200)).body).toEqual(before.body);
  });

  it('409s when renaming onto a name that is taken in another case', async () => {
    const res = await api
      .put(await urlOf('files'))
      .send({ name: 'hEALTH', category: 'Data', description: '', internal: false, version: 1, endpoints: [] })
      .expect(409);
    expect(res.body.error).toBe('That API name is already taken in v1');
  });

  it('400s on an update that lists an endpoint twice', async () => {
    const endpoints = [{ method: 'DELETE', path: '/f/{id}' }, { method: 'DELETE', path: '/F/{ID}' }];
    const res = await api
      .put(await urlOf('files'))
      .send({ name: 'Files', category: 'Data', description: '', internal: false, version: 1, endpoints })
      .expect(400);
    expect(res.body.issues.map((i: { path: string }) => i.path)).toEqual(['endpoints.1.path']);
  });

  it('keeps the slug when a save does not change the name', async () => {
    const url = await urlOf('files');
    const before = await api.get(url).expect(200);
    const res = await api
      .put(url)
      .send({ name: before.body.name, category: 'Moved', description: '', internal: false, version: 1, endpoints: [] })
      .expect(200);
    expect(res.body).toMatchObject({ id: before.body.id, slug: 'files', category: 'Moved' });
  });

  it('makes the name unique in the database itself, ignoring case', async () => {
    const { name } = await db.api.findUniqueOrThrow({ where: { slug_version: { slug: 'files', version: 1 } } });
    await expect(db.api.create({ data: { slug: 'other', name, category: 'X' } })).rejects.toThrow();
    await expect(db.api.create({ data: { slug: 'other', name: name.toUpperCase(), category: 'X' } })).rejects.toThrow();
  });

  it('makes method and path unique per API in the database itself, ignoring the path\'s case', async () => {
    const files = await internalIdOf('files');
    await db.endpoint.create({ data: { apiId: files, method: 'GET', path: '/Unique' } });
    await expect(db.endpoint.create({ data: { apiId: files, method: 'GET', path: '/unique' } })).rejects.toThrow();
    await db.endpoint.create({ data: { apiId: files, method: 'POST', path: '/unique' } });
    await db.endpoint.create({ data: { apiId: await internalIdOf('health'), method: 'GET', path: '/unique' } });
  });

  it('deletes an API and its endpoints', async () => {
    const url = await urlOf('files');
    const files = await internalIdOf('files');
    await api.delete(url).expect(204);
    await api.get(url).expect(404);
    expect(await db.endpoint.count({ where: { apiId: files } })).toBe(0);
    await api.delete(url).expect(404);
  });
});

describe('slugs for names that slugify alike', () => {
  const named = (name: string) => ({ name, category: 'Data', description: '', internal: false, version: 1, endpoints: [] });
  const create = async (name: string) => (await api.post('/api/apis').send(named(name)).expect(201)).body;

  it('adds a number to the slug, starting at 2', async () => {
    expect((await create('C++ Tools')).slug).toBe('c-tools');
    expect(await create('C# Tools')).toMatchObject({ slug: 'c-tools-2', name: 'C# Tools' });
    expect((await create('C! Tools')).slug).toBe('c-tools-3');
  });

  it('skips a number that another API already has as its slug', async () => {
    expect((await create('C Tools 2')).slug).toBe('c-tools-2');
    expect((await create('C++ Tools')).slug).toBe('c-tools');
    expect((await create('C# Tools')).slug).toBe('c-tools-3');
  });

  it('gives two saves at the same moment different slugs', async () => {
    const results = await Promise.all(
      ['C++ Tools', 'C# Tools'].map((name) => api.post('/api/apis').send(named(name)).expect(201)),
    );
    expect(results.map((r) => r.body.slug).sort()).toEqual(['c-tools', 'c-tools-2']);
  });

  it('numbers the slug when a rename clashes, and keeps the id and endpoints', async () => {
    await create('C++ Tools');
    const url = await urlOf('files');
    const res = await api
      .put(url)
      .send({ ...named('C# Tools'), endpoints: [{ method: 'GET', path: '/f' }] })
      .expect(200);
    expect(res.body.slug).toBe('c-tools-2');
    expect(res.body.endpoints).toHaveLength(1);
    expect(`/api/apis/${res.body.id}`).toBe(url);
  });

  it('keeps a numbered slug when a save leaves the name alone, even once the plain slug is free', async () => {
    const first = await create('C++ Tools');
    const second = await create('C# Tools');
    await api.delete(`/api/apis/${first.id}`).expect(204);
    const res = await api.put(`/api/apis/${second.id}`).send({ ...named('C# Tools'), category: 'Moved' }).expect(200);
    expect(res.body).toMatchObject({ slug: 'c-tools-2', category: 'Moved' });
  });

  it('keeps a numbered slug when a rename only changes the case', async () => {
    await create('C++ Tools');
    const second = await create('C# Tools');
    const res = await api.put(`/api/apis/${second.id}`).send(named('c# tools')).expect(200);
    expect(res.body).toMatchObject({ slug: 'c-tools-2', name: 'c# tools' });
  });

  it('gives "new" as a slug like any other, since URLs use the id', async () => {
    expect((await create('New')).slug).toBe('new');
  });

  it('gives a name with no letters or digits the slug "api", numbered like any other', async () => {
    expect(await create('!!!')).toMatchObject({ name: '!!!', slug: 'api' });
    expect(await create('日本語')).toMatchObject({ name: '日本語', slug: 'api-2' });
  });

  it('numbers slugs the same way when seeding', async () => {
    await createApisService(db).replaceAll([named('C++ Tools'), named('C# Tools'), named('!!!')]);
    const res = await api.get('/api/apis').expect(200);
    expect(res.body.items.map((a: { slug: string }) => a.slug)).toEqual(['api', 'c-tools-2', 'c-tools']);
  });
});

describe('versions', () => {
  const v = (name: string, version: number, extra: object = {}) => ({
    name, category: 'Data', description: '', internal: false, version, endpoints: [], ...extra,
  });
  const create = async (body: object) => (await api.post('/api/apis').send(body).expect(201)).body;

  it('puts every seeded API, and any API sent without a version, in v1', async () => {
    const list = await api.get('/api/apis?pageSize=100').expect(200);
    expect(new Set(list.body.items.map((a: { version: number }) => a.version))).toEqual(new Set([1]));
    expect(await create({ name: 'Plain', category: 'Data' })).toMatchObject({ version: 1 });
  });

  it('lets a name exist once in each version, with the same slug in each', async () => {
    const v2 = await create(v('Files', 2));
    expect(v2).toMatchObject({ name: 'Files', version: 2, slug: 'files' });
    expect((await api.get(await urlOf('files', 1)).expect(200)).body.version).toBe(1);
    expect((await api.get(await urlOf('files', 2)).expect(200)).body.id).toBe(v2.id);
  });

  it('409s on a name already in that version, ignoring case', async () => {
    await create(v('Files', 2));
    const res = await api.post('/api/apis').send(v('FILES', 2)).expect(409);
    expect(res.body.error).toBe('That API name is already taken in v2');
  });

  it('numbers slugs within a version only', async () => {
    await create(v('C++ Tools', 2));
    expect(await create(v('C# Tools', 2))).toMatchObject({ slug: 'c-tools-2' });
    expect(await create(v('C# Tools', 3))).toMatchObject({ slug: 'c-tools' });
  });

  it('filters the list by version, and pages within it', async () => {
    await create(v('Files', 2));
    await create(v('Jobs', 2, { internal: true }));
    const res = await api.get('/api/apis?version=2').expect(200);
    expect(res.body).toMatchObject({ total: 2, page: 1 });
    expect(res.body.items.map((a: { name: string }) => a.name)).toEqual(['Files', 'Jobs']);
    expect((await api.get('/api/apis?version=1').expect(200)).body.total).toBe(seed.length);
    expect((await request(app).get('/api/apis?version=2').expect(200)).body.total).toBe(1);
    expect((await api.get('/api/apis?version=7').expect(200)).body).toMatchObject({ items: [], total: 0 });
  });

  it.each(['0', 'v2', '1.5'])('rejects version=%s', async (version) => {
    const res = await api.get(`/api/apis?version=${version}`).expect(400);
    expect(res.body.issues[0].path).toBe('version');
  });

  it.each([0, 1.5, '2', 1000])('refuses to save version %j', async (version) => {
    const res = await api.post('/api/apis').send(v('Odd', 1, { version })).expect(400);
    expect(res.body.issues[0].path).toBe('version');
  });

  it('lists the versions in use, lowest first, leaving out internal-only ones for anonymous visitors', async () => {
    expect((await api.get('/api/apis/versions').expect(200)).body).toEqual([1]);
    await create(v('Next', 3));
    await create(v('Secret', 2, { internal: true }));
    expect((await api.get('/api/apis/versions').expect(200)).body).toEqual([1, 2, 3]);
    expect((await request(app).get('/api/apis/versions').expect(200)).body).toEqual([1, 3]);
  });

  it('moves an API to another version, keeping its id and taking a free slug there', async () => {
    await create(v('Files', 2, { name: 'Files!' })); // slug "files" in v2
    const url = await urlOf('files');
    const res = await api.put(url).send(v('Files', 2)).expect(200);
    expect(res.body).toMatchObject({ id: url.split('/').at(-1), version: 2, slug: 'files-2' });
  });

  it('409s when a move would clash with a name in the other version, leaving the API as it was', async () => {
    await create(v('Files', 2));
    const url = await urlOf('files');
    const before = await api.get(url).expect(200);
    const res = await api.put(url).send(v('files', 2)).expect(409);
    expect(res.body.error).toBe('That API name is already taken in v2');
    expect((await api.get(url).expect(200)).body).toEqual(before.body);
  });

  it('seeds the same name into two versions', async () => {
    await createApisService(db).replaceAll([v('Same', 1), v('Same', 2), v('Same!', 2)]);
    const res = await api.get('/api/apis?sortBy=name').expect(200);
    expect(res.body.items.map((a: { version: number; slug: string }) => `${a.version} ${a.slug}`)).toEqual(
      ['1 same', '2 same', '2 same-2'],
    );
  });

  it('makes the name unique per version in the database itself, ignoring case', async () => {
    await db.api.create({ data: { slug: 'files', name: 'Files', category: 'X', version: 2 } });
    await expect(db.api.create({ data: { slug: 'other', name: 'FILES', category: 'X', version: 2 } })).rejects.toThrow();
  });
});

describe('who can do what', () => {
  const body = { name: 'Open', category: 'Data', description: '', internal: false, version: 1, endpoints: [] };

  it('hides internal APIs from anonymous visitors, in the list and by id', async () => {
    const list = await request(app).get('/api/apis?pageSize=100').expect(200);
    expect(list.body.items).toHaveLength(seed.length - 2);
    expect(list.body.items.some((a: { internal: boolean }) => a.internal)).toBe(false);
    const search = await request(app).get('/api/apis?search=audit').expect(200);
    expect(search.body.items).toEqual([]);
    const res = await request(app).get(await urlOf('audit-log')).expect(404);
    expect(res.body.error).toMatch(/not found/);
    await request(app).get(await urlOf('files')).expect(200);
  });

  it('shows internal APIs to signed-in users, marked as internal', async () => {
    const user = agentFor(app, await signIn(app, db, 'USER'));
    const list = await user.get('/api/apis?pageSize=100').expect(200);
    expect(list.body.items).toHaveLength(seed.length);
    const audit = list.body.items.find((a: { slug: string }) => a.slug === 'audit-log');
    expect(audit).toMatchObject({ internal: true });
    const detail = await user.get(`/api/apis/${audit.id}`).expect(200);
    expect(detail.body).toMatchObject({ internal: true });
  });

  it('treats a bad token as anonymous when reading', async () => {
    const list = await agentFor(app, 'not-a-token').get('/api/apis').expect(200);
    expect(list.body.total).toBe(seed.length - 2);
  });

  it('asks anonymous visitors to sign in before writing', async () => {
    const url = await urlOf('files');
    await request(app).post('/api/apis').send(body).expect(401);
    await request(app).put(url).send(body).expect(401);
    const res = await request(app).delete(url).expect(401);
    expect(res.body).toEqual({ error: 'Sign in required' });
  });

  it('forbids users from writing, and changes nothing', async () => {
    const user = agentFor(app, await signIn(app, db, 'USER'));
    const url = await urlOf('files');
    await user.post('/api/apis').send(body).expect(403);
    await user.put(url).send(body).expect(403);
    await user.delete(url).expect(403);
    expect(await db.api.count()).toBe(seed.length);
    expect((await api.get(url).expect(200)).body.name).toBe('Files');
  });

  it('lets admins add, edit and delete an API', async () => {
    const created = await api.post('/api/apis').send(body).expect(201);
    await api.put(`/api/apis/${created.body.id}`).send({ ...body, category: 'Moved' }).expect(200);
    await api.delete(`/api/apis/${created.body.id}`).expect(204);
  });
});

describe('PUT replaces the whole API, so it refuses a body missing internal, version or endpoints', () => {
  it.each(['endpoints', 'internal', 'version'])('refuses a body with no %s and changes nothing', async (field) => {
    await db.api.update({ where: { slug_version: { slug: 'files', version: 1 } }, data: { internal: true, description: 'Keep me' } });
    const url = await urlOf('files');
    const before = await api.get(url).expect(200);
    const body = {
      name: before.body.name,
      category: before.body.category,
      description: 'Changed',
      internal: false,
      version: 1,
      endpoints: [],
    };
    delete body[field as keyof typeof body];

    const res = await api.put(url).send(body).expect(400);

    expect(res.body.issues).toEqual([expect.objectContaining({ path: field })]);
    const after = await api.get(url).expect(200);
    expect(after.body.endpoints).toEqual(before.body.endpoints);
    expect(after.body).toMatchObject({ internal: true, description: 'Keep me' });
  });

  it('saves a body with no description as blank, as POST does', async () => {
    await db.api.update({ where: { slug_version: { slug: 'files', version: 1 } }, data: { description: 'Old text' } });
    const url = await urlOf('files');
    const res = await api.put(url).send({ name: 'Files', category: 'Data', internal: false, version: 1, endpoints: [] }).expect(200);
    expect(res.body.description).toBe('');
  });

  it('ignores an id or slug sent to PUT, and keeps both', async () => {
    const url = await urlOf('files');
    const res = await api
      .put(url)
      .send({ id: 'other', slug: 'other', name: 'Files', category: 'Data', internal: false, version: 1, endpoints: [] })
      .expect(200);
    expect(res.body).toMatchObject({ id: url.split('/').at(-1), slug: 'files' });
  });

  it('still lets POST leave those fields out', async () => {
    const res = await api.post('/api/apis').send({ name: 'Sparse', category: 'Data' }).expect(201);
    expect(res.body).toMatchObject({ description: '', internal: false, version: 1, endpoints: [] });
  });
});

describe('the body size limit', () => {
  it('returns 413 for a body over the limit', async () => {
    const res = await api
      .post('/api/apis')
      .send({ name: 'Huge', category: 'Data', description: 'x'.repeat(1024 * 1024) })
      .expect(413);
    expect(res.body).toEqual({ error: 'Request body is too large' });
  });

  // Validation counts characters and the limit counts bytes. Control characters are the longest in
  // JSON (six bytes each, as \u0001), so this is the largest body validation can accept.
  // Paths must differ, so each starts with two of the control characters that escape to six bytes
  // (\b, \t, \n, \f and \r escape to two).
  it('fits the largest API validation allows', async () => {
    const longest = (length: number) => `/${'\u0001'.repeat(length - 2)}/`;
    const sixByte = Array.from({ length: 31 }, (_, i) => String.fromCharCode(i + 1)).filter((c) => !'\b\t\n\f\r'.includes(c));
    const path = (i: number) => `/${sixByte[i % sixByte.length]}${sixByte[Math.floor(i / sixByte.length)]}${longest(297)}`;
    await api
      .post('/api/apis')
      .send({
        name: 'n'.repeat(100),
        category: 'c'.repeat(50),
        description: longest(2000),
        internal: false,
        endpoints: Array.from({ length: 200 }, (_, i) => ({ method: 'GET', path: path(i), summary: longest(300) })),
      })
      .expect(201);
  });
});

it('returns 400 for malformed JSON and 404 for unknown routes', async () => {
  await api.post('/api/apis').set('content-type', 'application/json').send('{oops').expect(400);
  await api.get('/api/nothing').expect(404);
  await api.get('/api/services').expect(404);
});
