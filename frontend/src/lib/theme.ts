import { createTheme } from '@mui/material/styles';
import type { HttpMethod } from './types';

/** Design tokens: the single source for colors, fonts, radii and shadows (STYLE.md §6). */
export const T = {
  ink: '#151b24',
  ink2: '#474d58',
  ink3: '#757b83',
  line: '#dde1e8',
  canvas: '#f5f7fa',
  surface: '#ffffff',
  accent: '#3c68d9',
  accentInk: '#1e3f97',
  accentSoft: '#e5efff',
  danger: '#cc3336',
  dangerSoft: '#ffe7e4',
  good: '#2a904b',
  warn: '#d0901e',
  warnSoft: '#fef0d4',

  method: {
    GET: { ink: '#067132', soft: '#dcf7e1' },
    POST: { ink: '#0e5caf', soft: '#e1f0ff' },
    PUT: { ink: '#945a00', soft: '#ffecc9' },
    PATCH: { ink: '#6d41a9', soft: '#f1eaff' },
    DELETE: { ink: '#b32228', soft: '#ffe7e4' },
  } satisfies Record<HttpMethod, { ink: string; soft: string }>,

  fontSans: 'var(--font-geist-sans), system-ui, sans-serif',
  fontMono: 'var(--font-geist-mono), ui-monospace, monospace',

  radiusSm: '6px',
  radiusMd: '10px',
  radiusLg: '14px',

  // ink at 6% and 10% opacity (#RRGGBBAA).
  shadowCard: '0 1px 2px #151b240f',
  shadowRaised: '0 6px 20px #151b241a',

  transition: '150ms ease',
} as const;

const theme = createTheme({
  palette: {
    primary: { main: T.accent, dark: T.accentInk, light: T.accentSoft, contrastText: T.surface },
    error: { main: T.danger, light: T.dangerSoft },
    warning: { main: T.warn, light: T.warnSoft },
    success: { main: T.good },
    background: { default: T.canvas, paper: T.surface },
    text: { primary: T.ink, secondary: T.ink2, disabled: T.ink3 },
    divider: T.line,
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: T.fontSans,
    h1: { fontSize: '28px', fontWeight: 650, lineHeight: 1.25 },
    h2: { fontSize: '20px', fontWeight: 600, lineHeight: 1.3 },
    h3: { fontSize: '16px', fontWeight: 600, lineHeight: 1.4 },
    body1: { fontSize: '15px', fontWeight: 400, lineHeight: 1.6 },
    body2: { fontSize: '13px', fontWeight: 400, lineHeight: 1.5 },
    caption: { fontSize: '12px', fontWeight: 500, lineHeight: 1.4 },
    overline: { fontSize: '11px', fontWeight: 600, lineHeight: 1.4, letterSpacing: '0.08em' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':focus-visible': { outline: `2px solid ${T.accent}`, outlineOffset: '2px' },
      },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});

export default theme;
