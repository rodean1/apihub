import { splitPathParams } from './helpers';

describe('splitPathParams', () => {
  it('marks {param} segments', () => {
    expect(splitPathParams('/jobs/{jobId}/log')).toEqual([
      { text: '/jobs/', isParam: false },
      { text: '{jobId}', isParam: true },
      { text: '/log', isParam: false },
    ]);
  });

  it('returns one segment for a plain path', () => {
    expect(splitPathParams('/files')).toEqual([{ text: '/files', isParam: false }]);
  });
});
