import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AdminService } from '../services/admin.service';
import { firebaseAuth } from '../config/firebase.config';

export const adminGuard: CanActivateFn = async () => {

  const router = inject(Router);
  const adminService = inject(AdminService);

  await firebaseAuth.authStateReady();

  if (!firebaseAuth.currentUser) {
    return router.createUrlTree(['/login']);
  }

  return await adminService.isAdmin()
    ? true
    : router.createUrlTree(['/dashboard']);
};