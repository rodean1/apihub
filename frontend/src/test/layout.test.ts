import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(__dirname, '..');
const NEXT_ROUTE_FILES = new Set(['page.tsx', 'layout.tsx', 'loading.tsx', 'error.tsx', 'not-found.tsx']);

function walk(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const fullPath = path.join(directory, entry);
    return statSync(fullPath).isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const allFiles = walk(SRC).map((file) => path.relative(SRC, file).split(path.sep).join('/'));

describe('folder layout', () => {
  it('every component file is index.tsx', () => {
    const offenders = allFiles.filter((file) => {
      if (!file.endsWith('.tsx') || file.startsWith('test/')) return false;
      const name = path.basename(file);
      if (name === 'index.tsx' || name.endsWith('.test.tsx')) return false;
      return !(file.startsWith('app/') && NEXT_ROUTE_FILES.has(name));
    });
    expect(offenders).toEqual([]);
  });

  it('has no .css files', () => {
    expect(allFiles.filter((file) => file.endsWith('.css'))).toEqual([]);
  });
});
