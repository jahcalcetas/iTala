import { Injectable, signal } from '@angular/core';

import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';

import { firebaseAuth } from '../config/firebase.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly currentUser = signal<User | null>(null);

  readonly user = this.currentUser.asReadonly();

  readonly ready = signal(false);

  constructor() {
    onAuthStateChanged(firebaseAuth, (user) => {
      this.currentUser.set(user);
      this.ready.set(true);
    });
  }

  async loginWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();

    provider.setCustomParameters({
      prompt: 'select_account'
    });

    const result = await signInWithPopup(
      firebaseAuth,
      provider
    );

    return result.user;
  }

  async logout(): Promise<void> {
    await signOut(firebaseAuth);
  }
}
