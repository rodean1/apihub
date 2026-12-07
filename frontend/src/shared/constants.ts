/**
 * Read on the server only. It isn't NEXT_PUBLIC_, so it stays out of the browser bundle and can
 * change without a rebuild; the browser never calls the backend itself.
 */
const backendURL = (process.env.API_URL ?? 'http://localhost:4000').replace(/\/+$/, '');

export const apiBaseURL = `${backendURL}/api`;

/** How long to wait for the backend before showing an error instead of an endless spinner. */
export const REQUEST_TIMEOUT_MS = 10_000;
