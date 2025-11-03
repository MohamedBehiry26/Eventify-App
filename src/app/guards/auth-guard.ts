import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = await authService.getCurrentUser();

  if (user) {
    const requiredRole = route.data['role'];
    if (requiredRole) {
      const userRole = await authService.getUserRole(user.id);
      if (userRole === requiredRole) {
        return true;
      } else {
        alert('Access Denied: You must be an organizer to view this page.');
        router.navigate(['/']);
        return false;
      }
    }

    return true;
  } else {
    router.navigate(['/login']);
    return false;
  }
};
