import theme, { T } from './theme';
import type { HttpMethod } from './types';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const HEX = /^#[0-9a-f]{6}$/;
const COLOR_TOKENS = [
  'ink',
  'ink2',
  'ink3',
  'line',
  'canvas',
  'surface',
  'accent',
  'accentInk',
  'accentSoft',
  'danger',
  'dangerSoft',
  'good',
  'warn',
  'warnSoft',
] as const;

describe('theme', () => {
  it('every color token is a hex value', () => {
    for (const token of COLOR_TOKENS) expect(T[token]).toMatch(HEX);
  });

  it('every method has hex ink and soft tokens', () => {
    for (const method of METHODS) {
      expect(T.method[method].ink).toMatch(HEX);
      expect(T.method[method].soft).toMatch(HEX);
    }
  });

  it('shadows use hex colors', () => {
    expect(T.shadowCard).not.toContain('oklch');
    expect(T.shadowRaised).not.toContain('oklch');
  });

  it('the MUI palette uses the same values as the tokens', () => {
    expect(theme.palette.primary.main).toBe(T.accent);
    expect(theme.palette.error.main).toBe(T.danger);
    expect(theme.palette.warning.main).toBe(T.warn);
    expect(theme.palette.success.main).toBe(T.good);
    expect(theme.palette.background.default).toBe(T.canvas);
    expect(theme.palette.background.paper).toBe(T.surface);
    expect(theme.palette.text.primary).toBe(T.ink);
    expect(theme.palette.divider).toBe(T.line);
  });
});
