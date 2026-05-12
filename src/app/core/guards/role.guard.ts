import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Get the roles allowed for this specific route
  const expectedRoles = route.data['roles'] as Array<string>;
  
  const user = authService.currentUser();
  const userRole = user?.role?.toUpperCase();

  // If there's no session or role, redirect to login
  if (!userRole) {
    router.navigate(['/login']);
    return false;
  }

  // Strictly check if the user's role is in the allowed list
  if (expectedRoles.includes(userRole)) {
    return true;
  }

  // If unauthorized, boot them back to the login screen
  router.navigate(['/login']);
  return false;
};