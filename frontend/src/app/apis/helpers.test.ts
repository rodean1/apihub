import { buildCatalogQuery, formatVersion, pageCount, parseCatalogParams } from './helpers';

describe('parseCatalogParams', () => {
  it('uses defaults for empty params', () => {
    expect(parseCatalogParams({})).toEqual({ search: '', sortBy: 'name', order: 'asc', version: null, page: 1 });
  });

  it('falls back to defaults for unknown sortBy and order', () => {
    expect(parseCatalogParams({ sortBy: 'foo', order: 'sideways' })).toEqual({ search: '', sortBy: 'name', order: 'asc', version: null, page: 1 });
  });

  it('keeps valid sortBy and order', () => {
    expect(parseCatalogParams({ sortBy: 'endpointCount', order: 'desc' })).toMatchObject({
      sortBy: 'endpointCount',
      order: 'desc',
    });
  });

  it('takes the first of repeated search params', () => {
    expect(parseCatalogParams({ search: ['a', 'b'] }).search).toBe('a');
  });

  it('trims and caps search at 100 characters', () => {
    expect(parseCatalogParams({ search: `  ${'x'.repeat(150)}` }).search).toBe('x'.repeat(100));
  });
});

describe('buildCatalogQuery', () => {
  it('encodes search and drops default sort', () => {
    expect(buildCatalogQuery({ search: '100% a&b', sortBy: 'name', order: 'asc' })).toBe('?search=100%25+a%26b');
  });

  it('includes non-default sort and order', () => {
    expect(buildCatalogQuery({ sortBy: 'endpointCount', order: 'desc' })).toBe('?sortBy=endpointCount&order=desc');
  });

  it('returns an empty string for all defaults', () => {
    expect(buildCatalogQuery({ search: '  ', sortBy: 'name', order: 'asc' })).toBe('');
  });
});

describe('page', () => {
  it('reads a page number from the URL', () => {
    expect(parseCatalogParams({ page: '3' }).page).toBe(3);
  });

  it.each(['0', '-2', '1.5', '02', 'two', '9999999', ''])('treats page=%s as page 1', (page) => {
    expect(parseCatalogParams({ page }).page).toBe(1);
  });

  it('puts the page in the query only after page 1', () => {
    expect(buildCatalogQuery({ search: 'job', page: 2 })).toBe('?search=job&page=2');
    expect(buildCatalogQuery({ page: 1 })).toBe('');
  });

  it('counts pages of 10, with at least one', () => {
    expect([0, 1, 10, 11, 21].map(pageCount)).toEqual([1, 1, 1, 2, 3]);
  });
});

describe('version', () => {
  it('reads a version from the URL', () => {
    expect(parseCatalogParams({ version: '2' }).version).toBe(2);
  });

  it.each(['0', 'v2', '1.5', '1000', ''])('treats version=%s as every version', (version) => {
    expect(parseCatalogParams({ version }).version).toBeNull();
  });

  it('puts the version in the query, and leaves it out for every version', () => {
    expect(buildCatalogQuery({ version: 2, page: 2 })).toBe('?version=2&page=2');
    expect(buildCatalogQuery({ version: null })).toBe('');
  });

  it('formats a version as v<number>', () => {
    expect(formatVersion(3)).toBe('v3');
  });
});
