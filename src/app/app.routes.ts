import { Routes } from '@angular/router';

import { LoginComponent } from
  './features/auth/login/login.component';

import { OnboardingComponent } from
  './features/onboarding/onboarding.component';

import { DashboardComponent } from
  './features/dashboard/dashboard.component';

import { AdminComponent } from
  './features/admin/admin.component';

import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from
  './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'onboarding',
    component: OnboardingComponent,
    canActivate: [authGuard]
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [adminGuard]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
