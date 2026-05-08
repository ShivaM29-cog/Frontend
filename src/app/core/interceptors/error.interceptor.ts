import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { normalizeError } from '../helpers/error.helper';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        const apiError = normalizeError(err);
        toastService.showError(toFriendlyMessage(apiError.status, apiError.message));
      }

      return throwError(() => err);
    }),
  );
};

function toFriendlyMessage(status: number, message: string): string {
  if (status === 0) {
    return 'Unable to reach the server. Please check your connection and try again.';
  }

  if (status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (status === 403) {
    return message || 'You do not have permission to perform this action.';
  }

  if (status >= 500) {
    return 'The server could not complete the request. Please try again shortly.';
  }

  return message || 'The request could not be completed.';
}
