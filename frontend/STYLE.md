# APIHub Frontend Style Guide

How the frontend is organized and styled. Every rule marked **(lint)** is enforced by `npm run lint`; the rest are reviewed by hand. When this guide and the code disagree, fix one of them in the same pull request.

Stack: Next.js 16 (App Router) · React 19 · MUI 9 with Emotion · TypeScript 6.0.

---

## 1. The rules at a glance

| # | Rule | Enforced |
|---|---|---|
| 1 | MUI (`sx` and `styled()`) is the only styling system. No Tailwind, no CSS Modules, no `.css` files, no `style={{}}`. | lint |
| 2 | An element may carry **at most 3 inline styles** (top-level `sx` keys). Anything more becomes a styled component. | lint |
| 3 | Styled components live in a file named **`styled.ts`** beside the component that uses them. `styled()` is called nowhere else. | lint |
| 4 | Types and interfaces live in a file named **`types.ts`** beside the component that uses them. No `type`, `interface` or inline object types in `.tsx` or `styled.ts` files. | lint |
| 5 | Something used by two or more components (a styled component, a type, a sub-component, a helper) moves up to their **nearest common parent folder**. | review |
| 6 | Every component has its own folder with an `index.tsx`. | test |
| 7 | Colors, fonts and radii come from the tokens in `src/lib/theme.ts`. No color literals anywhere else. | lint |
| 8 | Names are written out in full: `theme`, not `t`; `endpointCount`, not `cnt`. | review |

---

## 2. File layout

### A component folder

```
ApiCard/
├── index.tsx        the component; default export
├── styled.ts        styled components only this component uses
├── types.ts         ApiCardProps and any other types only this component uses
├── helpers.ts       pure functions only this component uses (optional)
└── index.test.tsx   tests (optional)
```

Create `styled.ts`, `types.ts` and `helpers.ts` only when there is something to put in them.

### Moving shared code up

When a second component needs something, move it to the nearest folder that contains both, beside their folders:

```
src/app/apis/components/
├── ApiForm/
│   ├── index.tsx
│   ├── types.ts              ApiFormProps, FormValues, EndpointFormRow:
│   │                         used by ApiForm AND EndpointRowsField, so they sit here
│   ├── helpers.ts
│   └── EndpointRowsField/    only ApiForm renders it, so it nests inside
│       ├── index.tsx
│       ├── styled.ts
│       └── types.ts          EndpointRowsFieldProps
├── MethodBadge/              used by /apis/[id] and by ApiForm, so it sits at apis/components
├── styled.ts                 styled components shared by several folders here
└── types.ts                  types shared by several folders here
```

A component used by the root layout or by routes in unrelated trees goes to `src/components/` (for example `AppShell`, `EmptyState`). Something shared only by pages under `/apis` lives in `src/app/apis/` (for example `PageHeader` in `src/app/apis/styled.ts`). Domain types that mirror the backend (`ApiListItem`, `ApiDetail`, `Endpoint`, …) are used everywhere, so they live in `src/lib/types.ts`.

When a shared thing goes back to having one user, move it back down.

### Next.js route files

`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` and `not-found.tsx` keep the names Next.js requires. They put components together and pass data; they hold little or no styling. Their prop types go in a `types.ts` beside them.

---

## 3. Inline styles: the 3-key limit

An **inline style** is one top-level key in an element's `sx` prop. Count them this way:

| Counts as | Example |
|---|---|
| 1 | `p: 2` |
| 1 | `display: { xs: 'none', md: 'flex' }` (one breakpoint object, one key) |
| 1 | `'&:hover': { background: T.accentSoft, color: T.accentInk }` (one selector, one key) |
| 0 | Component props: `variant`, `size`, `color="error"`, `fullWidth`, `<Stack spacing={2} direction="row">` |

**3 or fewer keys:** keep them in `sx`.

```tsx
<Typography variant="body2" sx={{ color: T.ink2, mt: 1 }}>…</Typography>
```

**4 or more keys:** move them into a styled component in `styled.ts`.

```tsx
// ✗ 5 keys: lint error
<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, borderBottom: `1px solid ${T.line}` }} />

// ✓ styled.ts
export const CardHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '0 16px',
  borderBottom: `1px solid ${T.line}`,
});

// ✓ index.tsx
<CardHeader>…</CardHeader>
```

Also:

- `sx` must be an object literal written on the element. `sx={headerStyles}` or `sx={[...]}` would hide how many keys there are. **(lint)**
- `style={{}}` is not allowed at all. **(lint)**
- MUI system props on `Box` or `Typography` (`<Box mt={2}>`) are not allowed. They are deprecated, and they get around the limit. Use `sx`. **(lint)**
- You may lift styles into a styled component before reaching 4 keys if that gives the element a meaningful name.

---

## 4. `styled.ts`

```ts
'use client';

import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import { T } from '@/lib/theme';
import type { MethodBadgeRootProps } from './types';

export const MethodBadgeRoot = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'method',
})<MethodBadgeRootProps>(({ method }) => ({
  display: 'inline-flex',
  minWidth: 56,
  justifyContent: 'center',
  padding: '2px 8px',
  borderRadius: T.radiusSm,
  fontFamily: T.fontMono,
  fontSize: 12,
  fontWeight: 600,
  color: T.method[method].ink,
  background: T.method[method].soft,
}));
```

- Begin the file with `'use client'`.
- Export only styled components. Constants and helpers go in `helpers.ts`.
- **Naming:** name each component for its role, in PascalCase, without a `Styled` prefix. The outermost element is `<Component>Root` (`ApiCardRoot`). Inner parts are `<Component><Part>` (`ApiCardFooter`, `ApiCardTitle`).
- **Custom props:** declare their types in `types.ts` as `<StyledName>Props`. Always pass `shouldForwardProp` so the props never reach the DOM.
- Use the object syntax, not template literals.
- If you need the MUI theme (breakpoints, spacing), take it from the callback as `({ theme }) => ({ … })` and spell out `theme`.
- Inside `styled()` write spacing in pixels (`gap: 8`). `theme.spacing()` is fine too. Inside `sx` use spacing units (`gap: 1`).

---

## 5. `types.ts`

```ts
import type { ApiListItem } from '@/lib/types';

export interface ApiCardProps {
  api: ApiListItem;
}
```

- Props are named `<Component>Props` and exported.
- Use `interface` for object shapes and `type` for unions, aliases and mapped types.
- Import types with `import type`.
- `types.ts` holds only types: no values, no `'use client'`.
- Inline object types such as `({ api }: { api: ApiListItem })` are not allowed in `.tsx` and `styled.ts` files. **(lint)**
- Test files (`*.test.ts(x)`) and `src/test/` are exempt.

---

## 6. Design tokens

Every token lives in `src/lib/theme.ts`, which exports:

- `T` holds every token. Colors are 6-digit lowercase hex (`#3c68d9`), so the same values work in `sx`, in `styled()` and in the MUI palette.
- `theme` is the MUI theme. Its palette reads from `T` (`primary.main: T.accent`), so a color has one definition and the two can't drift.

Colors are hex only: don't add `oklch()`, `rgb()` or `hsl()` values. MUI's color helpers, which work out hover and contrast colors from the palette, can't parse `oklch()`. For transparency, use 8-digit hex (`#151b240f` is `ink` at 6%) or MUI's `alpha()` helper.

To add a color, add it to `T` and to the tables below in the same change.

Write `color: T.ink2`, never `color: '#474d58'`. A hex, `rgb()`, `hsl()` or `oklch()` literal outside `theme.ts` is a lint error. To show a status, use MUI `color` props (`<Button color="error">`, `<Alert severity="warning">`). They read from the palette.

### Neutrals and accent

| Token | Value | Use |
|---|---|---|
| `ink` | `#151b24` | Headings, main text |
| `ink2` | `#474d58` | Body text, descriptions |
| `ink3` | `#757b83` | Metadata, placeholders, captions |
| `line` | `#dde1e8` | Borders, dividers |
| `canvas` | `#f5f7fa` | Page background |
| `surface` | `#ffffff` | Cards, app bar, dialogs, tables |
| `accent` | `#3c68d9` | Primary actions, links, focus ring |
| `accentInk` | `#1e3f97` | Text on `accentSoft` |
| `accentSoft` | `#e5efff` | Selected and hover backgrounds |
| `danger` | `#cc3336` | Destructive actions, errors |
| `dangerSoft` | `#ffe7e4` | Error backgrounds |
| `good` | `#2a904b` | Success |
| `warn` | `#d0901e` | Warnings, the "Internal" badge |
| `warnSoft` | `#fef0d4` | Warning backgrounds |

### HTTP method colors: `T.method[method]`

Each method has an `ink` (text) and a `soft` (background). Use them only through `MethodBadge`.

| Method | `ink` | `soft` |
|---|---|---|
| GET | `#067132` | `#dcf7e1` |
| POST | `#0e5caf` | `#e1f0ff` |
| PUT | `#945a00` | `#ffecc9` |
| PATCH | `#6d41a9` | `#f1eaff` |
| DELETE | `#b32228` | `#ffe7e4` |

### Type, shape and depth

| Token | Value | Use |
|---|---|---|
| `fontSans` | `var(--font-geist-sans), system-ui, sans-serif` | All UI text |
| `fontMono` | `var(--font-geist-mono), ui-monospace, monospace` | Ids, paths, methods, code |
| `radiusSm` | `6px` | Badges, chips, inputs |
| `radiusMd` | `10px` | Cards, menus, table container |
| `radiusLg` | `14px` | Dialogs |
| `shadowCard` | `0 1px 2px #151b240f` (`ink` at 6%) | Cards at rest |
| `shadowRaised` | `0 6px 20px #151b241a` (`ink` at 10%) | Card hover, menus, dialogs |
| `transition` | `150ms ease` | All hover and focus transitions |

Fonts load through `next/font/google` in `src/app/layout.tsx`, which exposes the CSS variables above.

---

## 7. Typography

Use `Typography` variants. Drop to a manual `sx` only when no variant fits, and only for `fontFamily`, `color` or `fontWeight`.

| Variant | Size / weight / line height | Use |
|---|---|---|
| `h1` | 28px / 650 / 1.25 | Page title (one per page) |
| `h2` | 20px / 600 / 1.3 | Section title ("Endpoints") |
| `h3` | 16px / 600 / 1.4 | Card title, dialog title |
| `body1` | 15px / 400 / 1.6 | Descriptions, form text |
| `body2` | 13px / 400 / 1.5 | Secondary text, table cells |
| `caption` | 12px / 500 / 1.4 | Counts, timestamps, helper text |
| `overline` | 11px / 600 / 1.4, `letterSpacing: 0.08em` | Small section labels |

- Ids, paths and methods use `T.fontMono`. The API detail page's `Code` styled component (`ApiHeader/styled.ts`) shows inline slugs. When a second page needs it, move it up to the nearest common parent.
- Path parameters such as `{jobId}` render in `T.accentInk` inside the path.
- Use sentence case everywhere: "New API", "Add endpoint", not "Add Endpoint".

---

## 8. Spacing and layout

The MUI spacing unit is **8px** (`p: 2` = 16px). Stick to 0.5, 1, 1.5, 2, 3, 4 and 6.

| Context | Value |
|---|---|
| Page content | `Container maxWidth="lg"`. Horizontal gutters 2 on `xs`, 3 from `sm`. Vertical padding 4 |
| Gap between page sections | 4 |
| Page header (title and actions) to content | 3 |
| Card padding | 2.5 |
| Gap between cards in the grid | 2 |
| Form fields, stacked | `Stack spacing={2.5}` |
| Inline items (chips, icon and label) | 1 |

- Use `Stack` for one-dimensional layouts and `Grid` (MUI 9; formerly `Grid2`) for the card grid. Use `Box` only when neither fits.
- The catalog grid has 1 column on `xs`, 2 from `sm` and 3 from `md`.
- Breakpoints are MUI's defaults: `xs 0`, `sm 600`, `md 900`, `lg 1200`.
- Long unbroken strings (paths, ids, descriptions) get `overflowWrap: 'anywhere'`. Card descriptions are cut to 3 lines.

---

## 9. Component patterns

**Buttons**
- A view has at most one `variant="contained"` button: its primary action.
- Secondary actions use `outlined`, and tertiary actions (Cancel) use `text`.
- Destructive actions use `color="error"`. They are `outlined` on a page and `contained` only inside the confirmation dialog.
- An icon-only button is an `IconButton` with an `aria-label`.

**Surfaces**
- Cards are `surface`, with a `1px solid T.line` border, `radiusMd` and `shadowCard`.
- A clickable card changes to `shadowRaised` and an `accent` border on hover and on focus-visible.

**Chips and badges**
- Categories use `CategoryChip` (MUI `Chip`, `size="small"`, `variant="outlined"`).
- Internal APIs show `InternalBadge` (`warn` / `warnSoft`).
- Methods use `MethodBadge`.
- Never build a one-off badge.

**Forms**
- `TextField` is `fullWidth`, with the default `outlined` variant.
- Labels are always visible; a placeholder never replaces a label.
- Show errors through `error` and `helperText` on the field. Show errors that belong to no field in an `Alert severity="error"` above the actions.
- Disable submit buttons while a request is in flight, and change their label to "Saving…".

**Tables**
- Use MUI `Table` with `size="small"` inside a `TableContainer` that has the card surface styling.
- Header cells use the `overline` style.

**Dialogs**
- Use them only to confirm destructive actions.
- The title says what will happen ("Delete Job Execution?"), and the confirm button repeats the verb ("Delete").

**States.** Every data view handles all four:

| State | Pattern |
|---|---|
| Loading | `loading.tsx` with a centered `CircularProgress`, or `Skeleton`s shaped like the content |
| Empty | `EmptyState`: icon, one-line title, one-line hint, and an action where one makes sense |
| Error | `error.tsx` with an `Alert severity="error"` that names what failed and offers a "Try again" button |
| Not found | `notFound()` → `not-found.tsx` built on `EmptyState` |

---

## 10. Accessibility

- Text colors keep a 4.5:1 contrast ratio on their background. `ink3` is only for text 12px and larger, on `surface` or `canvas`.
- Never remove focus outlines. The theme gives every focusable element a 2px `accent` focus-visible ring.
- Each page has exactly one `h1`. Headings do not skip levels.
- An icon that carries meaning has a text label or `aria-label`. A decorative icon gets `aria-hidden`.
- A colored badge always shows its text too ("GET", "Internal"); color is never the only cue.

---

## 11. Global CSS

The only global CSS is a single `GlobalStyles` block in `src/components/Providers/index.tsx`. It holds `@keyframes`, `::selection` and body base styles, and it is the only place for them.

---

## 12. Review checklist

- [ ] `npm run lint`, `npm run typecheck` and `npm test` pass.
- [ ] No element has more than 3 `sx` keys. Larger style blocks are named styled components in `styled.ts`.
- [ ] Every new type or interface is in a `types.ts`, at the level of the component that uses it.
- [ ] Shared styled components, types and sub-components sit in the nearest common parent, and nothing shared is left in a single component's folder.
- [ ] No color literals outside `src/lib/theme.ts`.
- [ ] Loading, empty, error and not-found states are handled.
- [ ] Icon buttons have `aria-label`s, and there is one `h1` per page.
