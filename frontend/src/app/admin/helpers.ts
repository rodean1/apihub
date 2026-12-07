const dateFormat = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

/** "Dec 10, 2026". UTC, so the server and the browser render the same text. */
export const formatDate = (isoDate: string) => dateFormat.format(new Date(isoDate));

/** Action failures arrive as ApiErrors; anything else gets a generic message. */
export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Try again.';
