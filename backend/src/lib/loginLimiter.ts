import { HttpError } from './httpError.js';

export type LoginLimiterOptions = { maxFailures?: number; windowMs?: number; now?: () => number };

/**
 * Locks an email after too many wrong passwords, so passwords can't be guessed without limit. It
 * counts per email, not per IP: every request reaches the backend through the frontend's server, so
 * they would all share one IP. Kept in memory, which suits the single-server SQLite setup; a
 * restart clears it.
 */
export function createLoginLimiter({ maxFailures = 5, windowMs = 15 * 60_000, now = Date.now }: LoginLimiterOptions = {}) {
  const failures = new Map<string, { count: number; resetAt: number }>();

  const current = (key: string) => {
    const entry = failures.get(key);
    if (entry && entry.resetAt <= now()) {
      failures.delete(key);
      return undefined;
    }
    return entry;
  };

  return {
    /** Throws 429 while `key` is locked. Call before checking the password. */
    assertAllowed(key: string) {
      const entry = current(key);
      if (entry && entry.count >= maxFailures) {
        const minutes = Math.max(1, Math.ceil((entry.resetAt - now()) / 60_000));
        throw new HttpError(429, `Too many wrong passwords. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
      }
    },

    recordFailure(key: string) {
      const entry = current(key);
      if (entry) entry.count += 1;
      else failures.set(key, { count: 1, resetAt: now() + windowMs });
      // Keep memory bounded if many different emails are tried.
      if (failures.size > 10_000) for (const name of [...failures.keys()]) current(name);
    },

    reset(key: string) {
      failures.delete(key);
    },
  };
}

export type LoginLimiter = ReturnType<typeof createLoginLimiter>;
