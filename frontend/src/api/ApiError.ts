import type { ActionResult, ValidationIssue } from '@/lib/types';

/** A failed backend call. `status` is 0 when the backend could not be reached at all. */
export class ApiError extends Error {
  readonly status: number;
  readonly issues: ValidationIssue[];

  constructor(status: number, message: string, issues: ValidationIssue[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.issues = issues;
  }
}

/** Turns an action's result back into its data, or throws the ApiError it stands for. */
export function unwrapResult<Data>(result: ActionResult<Data>): Data {
  if (result.ok) return result.data;
  const { status, message, issues } = result.error;
  throw new ApiError(status, message, issues);
}
