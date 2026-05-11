import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models/api.models';

/**
 * Normalize any HTTP error into a consistent ApiError shape.
 */
export function normalizeError(err: unknown): ApiError {
  if (err instanceof HttpErrorResponse) {
    let body = err.error;

    // 1. If the body is a raw string (e.g., from responseType: 'text'), parse it first
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (e) {
        // If it fails to parse, it's a genuine plain text error string, so do nothing
      }
    }

    // 2. Safely extract ONLY the user-friendly message
    const message =
      typeof body === 'string'
        ? body
        : body?.message ?? body?.error ?? err.statusText ?? 'Unknown error';

    return {
      status: err.status,
      message: message, // Now this will just be the isolated string like "Invalid credentials"
      timestamp: body?.timestamp,
      path: body?.path,
    };
  }
  
  if (err instanceof Error) {
    return { status: 0, message: err.message };
  }
  
  return { status: 0, message: 'An unexpected error occurred' };
}