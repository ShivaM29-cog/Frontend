import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models/api.models';

/**
 * Normalize any HTTP error into a consistent ApiError shape.
 */
export function normalizeError(err: unknown): ApiError {
  if (err instanceof HttpErrorResponse) {
    // Backend may return { message: '...' } or a plain string body
    const body = err.error;
    const message =
      typeof body === 'string'
        ? body
        : body?.message ?? body?.error ?? err.statusText ?? 'Unknown error';
    return {
      status: err.status,
      message,
      timestamp: body?.timestamp,
      path: body?.path,
    };
  }
  if (err instanceof Error) {
    return { status: 0, message: err.message };
  }
  return { status: 0, message: 'An unexpected error occurred' };
}
