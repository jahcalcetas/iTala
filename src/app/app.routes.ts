import { Routes } from '@angular/router';

import { LoginComponent } from
  './features/auth/login/login.component';

import { OnboardingComponent } from
  './features/onboarding/onboarding.component';

import { DashboardComponent } from
  './features/dashboard/dashboard.component';

import { authGuard } from './core/guards/auth.guard';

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
    path: '**',
    redirectTo: 'login'
  }
];
