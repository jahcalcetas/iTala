import {
  Component,
  inject,
  signal
} from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMessage = signal('');

  async login(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');

    try {
      const user = await this.auth.loginWithGoogle();

      await this.userService.initializeUser(user.uid);
      await this.router.navigate(['/onboarding']);
    } catch (error) {
      console.error(error);

      this.errorMessage.set(
        'Unable to sign in. Please try again.'
      );
    } finally {
      this.loading.set(false);
    }
  }

  async logout(): Promise<void> {
    this.errorMessage.set('');

    try {
      await this.auth.logout();
    } catch (error) {
      console.error(error);

      this.errorMessage.set(
        'Unable to sign out. Please try again.'
      );
    }
  }
}
