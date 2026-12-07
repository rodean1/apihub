import { AxiosError } from 'axios';
import { getSessionToken } from '@/lib/session';
import { apiBaseURL, REQUEST_TIMEOUT_MS } from '@/shared/constants';
import { adapter, respond, sentConfig, installMockAdapter } from '@/test/mockAdapter';
import axios, { ApiError } from '../axios';
import { ApisAPI } from './ApisAPI';

// The real one reads the request's cookies, which only exist while Next.js handles a request.
vi.mock('@/lib/session', () => ({ getSessionToken: vi.fn() }));

installMockAdapter();

beforeEach(() => {
  vi.mocked(getSessionToken).mockResolvedValue(undefined);
});

const input = {
  name: 'A',
  category: 'B',
  description: '',
  internal: false,
  version: 1,
  endpoints: [{ method: 'GET' as const, path: 'x', summary: '' }],
};

describe('ApisAPI', () => {
  it('list returns the body and builds the query string', async () => {
    const page = { items: [{ id: 'a' }], total: 11, page: 2, pageSize: 10 };
    respond(200, page);
    await expect(
      ApisAPI.list({ search: '100% a&b', sortBy: 'category', order: 'desc', page: 2, pageSize: 10 }),
    ).resolves.toEqual(page);
    expect(axios.getUri(sentConfig())).toBe(
      `${apiBaseURL}/apis?search=100%25+a%26b&sortBy=category&order=desc&page=2&pageSize=10`,
    );
  });

  it('list omits empty params', async () => {
    respond(200, { items: [], total: 0, page: 1, pageSize: 10 });
    await ApisAPI.list({ search: '' });
    expect(axios.getUri(sentConfig())).toBe(`${apiBaseURL}/apis`);
  });

  it('versions asks for every version in use', async () => {
    respond(200, [1, 2]);
    await expect(ApisAPI.versions()).resolves.toEqual([1, 2]);
    expect(sentConfig()).toMatchObject({ method: 'get', url: `${apiBaseURL}/apis/versions` });
  });

  it('list sends the version filter, and leaves it out when null', async () => {
    respond(200, { items: [], total: 0, page: 1, pageSize: 10 });
    await ApisAPI.list({ version: 2 });
    expect(axios.getUri(sentConfig())).toBe(`${apiBaseURL}/apis?version=2`);
    respond(200, { items: [], total: 0, page: 1, pageSize: 10 });
    await ApisAPI.list({ version: null });
    expect(axios.getUri(adapter.mock.calls[1][0])).toBe(`${apiBaseURL}/apis`);
  });

  it('categories asks for every category', async () => {
    respond(200, ['Compute', 'Data']);
    await expect(ApisAPI.categories()).resolves.toEqual(['Compute', 'Data']);
    expect(sentConfig()).toMatchObject({ method: 'get', url: `${apiBaseURL}/apis/categories` });
  });

  it('get encodes the id', async () => {
    respond(200, { id: 'a b' });
    await expect(ApisAPI.get('a b')).resolves.toEqual({ id: 'a b' });
    expect(sentConfig().url).toBe(`${apiBaseURL}/apis/a%20b`);
  });

  it('create posts the input as JSON and returns the saved API', async () => {
    respond(201, { id: 'a' });
    await expect(ApisAPI.create(input)).resolves.toEqual({ id: 'a' });
    expect(sentConfig()).toMatchObject({ method: 'post', url: `${apiBaseURL}/apis` });
    expect(JSON.parse(sentConfig().data as string)).toEqual(input);
  });

  it('update puts to the id', async () => {
    respond(200, { id: 'a' });
    await ApisAPI.update('a', input);
    expect(sentConfig()).toMatchObject({ method: 'put', url: `${apiBaseURL}/apis/a` });
  });

  it('remove deletes the id', async () => {
    respond(204, '');
    await ApisAPI.remove('a b');
    expect(sentConfig()).toMatchObject({ method: 'delete', url: `${apiBaseURL}/apis/a%20b` });
  });

  it('sends the session token as a Bearer token', async () => {
    vi.mocked(getSessionToken).mockResolvedValue('the-token');
    respond(200, []);
    await ApisAPI.list();
    expect(sentConfig().headers.get('Authorization')).toBe('Bearer the-token');
  });

  it('sends no Authorization header when signed out', async () => {
    respond(200, []);
    await ApisAPI.list();
    expect(sentConfig().headers.has('Authorization')).toBe(false);
  });

  it('turns an error response into an ApiError with the backend message', async () => {
    respond(404, { error: 'API "x" not found' });
    const error = await ApisAPI.get('x').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, message: 'API "x" not found', issues: [] });
  });

  it('keeps validation issues', async () => {
    const issues = [{ path: 'endpoints.0.path', message: 'path must start with "/"' }];
    respond(400, { error: 'Validation failed', issues });
    const error = await ApisAPI.create(input).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).issues).toEqual(issues);
  });

  it('falls back to the status when the error body is not JSON', async () => {
    respond(502, '<html>Bad gateway</html>');
    const error = await ApisAPI.list().catch((caught: unknown) => caught);
    expect(error).toMatchObject({ status: 502, message: 'Request failed with status 502' });
  });

  it('turns a network failure into status 0', async () => {
    adapter.mockRejectedValue(new AxiosError('Network Error', AxiosError.ERR_NETWORK));
    const error = await ApisAPI.list().catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0, message: `Could not reach the APIHub backend at ${apiBaseURL}` });
  });

  it('gives up on a backend that never answers', async () => {
    adapter.mockRejectedValue(new AxiosError('timeout', AxiosError.ECONNABORTED));
    const error = await ApisAPI.list().catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0, message: `The APIHub backend at ${apiBaseURL} did not respond in time` });
    expect(axios.defaults.timeout).toBe(REQUEST_TIMEOUT_MS);
  });
});
