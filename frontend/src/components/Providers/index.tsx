'use client';

import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider } from '@mui/material/styles';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import theme, { T } from '@/lib/theme';
import type { ProvidersProps } from './types';

/** The one global stylesheet (STYLE.md §11). */
const globalStyles = {
  body: { background: T.canvas, color: T.ink, WebkitFontSmoothing: 'antialiased' },
  '::selection': { background: T.accentSoft, color: T.accentInk },
} as const;

export default function Providers({ children }: ProvidersProps) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <GlobalStyles styles={globalStyles} />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
