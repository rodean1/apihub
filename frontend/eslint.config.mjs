import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import apihub from './eslint-rules/index.mjs';

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores(['.next/**', 'node_modules/**', 'next-env.d.ts', 'coverage/**']),
  {
    files: ['eslint-rules/**/*.mjs'],
    rules: { 'import/no-anonymous-default-export': 'off' },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/test/**', '**/*.test.ts', '**/*.test.tsx'],
    plugins: { apihub },
    rules: {
      'apihub/max-sx-properties': ['error', { max: 3 }],
      'apihub/no-style-attribute': 'error',
      'apihub/no-system-props': 'error',
      'apihub/types-in-types-file': 'error',
      'apihub/styled-in-styled-file': 'error',
      'apihub/no-color-literals': 'error',
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['*.css'], message: 'No CSS files. Use sx or styled() (STYLE.md §1).' }] },
      ],
    },
  },
]);
