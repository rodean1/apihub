# APIHub Frontend

Next.js (App Router) + MUI app for browsing and managing the APIs served by `../backend`.

New to the project? Start with the [main README](../README.md), which walks through setup step by step.

## Prerequisites

The backend must be running:

```bash
cd ../backend
npm install
npm run setup   # migrate + seed from ../apis.json
npm run dev     # http://localhost:4000
```

## Running

```bash
npm install
cp .env.example .env.local   # optional; defaults to http://localhost:4000
npm run dev                  # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on port 3000 |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint, including the project's style-convention rules |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest suite |

## Signing in

Anyone can browse public APIs. Signed-in users also see internal ones, and admins get **New API**, **Edit**, **Delete** and the **Invites** and **Users** pages under `/admin`. Sign-up (`/register`) needs an invite code, which the backend emails (in development, prints in its terminal) with a link that fills in the form.

- **The session is an httpOnly cookie** (`apihub_session`, `src/lib/session.ts`) holding the backend's token. Page JavaScript can't read it. The `signIn`, `signUp` and `signOut` Server Actions set and clear it.
- **Every backend call is made as the visitor.** A request interceptor in `src/api/axios.ts` reads the cookie and sends it as `Authorization: Bearer …`, so services never pass tokens around.
- **`getCurrentUser()`** (`src/lib/currentUser.ts`) asks the backend who the cookie belongs to, once per request. The root layout passes the user to `AppShell`, and pages use `isAdmin(user)` (`src/lib/roles.ts`) to decide which controls to show.
- **`requireAdmin()`** guards `/admin/*` (in `src/app/admin/layout.tsx`), `/apis/new` and `/apis/[id]/edit`: signed-out visitors go to `/login`, and everyone else gets the 404 page.
- **Hiding a control is for the user's sake, not security.** The backend checks the role on every call, so a hand-made request still gets a 401 or 403.

## Calling the backend

**The browser never calls the backend.** Every call is made by the Next.js server, so there are no cross-origin requests and CORS never comes into play.

All backend calls go through the classes in `src/api/services/`: `ApisAPI`, `AuthAPI`, `InvitesAPI` and `UsersAPI`. They use the axios instance in `src/api/axios.ts`, so a call resolves to the response body and rejects with an `ApiError` (`src/api/ApiError.ts`). The services and `axios.ts` import `server-only`, so importing them from a client component fails the build. The backend's address comes from `API_URL`, which isn't `NEXT_PUBLIC_`, so it's read when the server runs and never reaches the browser. To add a resource, add another class beside them.

- **Pages read on the server.** Server components call `ApisAPI` while rendering, so the page arrives with its data.
- **Saves go through Server Actions.** `ApiForm` and `DeleteApiDialog` call `createApi`, `updateApi` and `deleteApi` from `src/api/actions.ts`, and the admin pages call `createInvite`, `revokeInvite`, `updateUserRole` and `deleteUser`. Next.js sends each call to its own server, which calls the service. Then the component calls `router.refresh()` to re-render with the new data.
- **Actions return failures instead of throwing them.** In production, Next.js hides a thrown error's message from the browser, so an action returns an `ActionResult`: `{ ok: true, data }` or `{ ok: false, error: { status, message, issues } }`. The component passes it to `unwrapResult`, which gives back the data or throws the equivalent `ApiError`, so the form's error handling works as before.

## Conventions

Read [STYLE.md](STYLE.md) before writing components. `npm run lint` enforces most of it.
