import { Injectable } from '@angular/core';

import { doc, getDocFromServer } from 'firebase/firestore';

import {
  db,
  firebaseAuth
} from '../config/firebase.config';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  async isAdmin(): Promise<boolean> {

    await firebaseAuth.authStateReady();

    const user = firebaseAuth.currentUser;

    if (!user) {
      return false;
    }

    try {

      const snapshot = await getDocFromServer(
        doc(db, 'adminUsers', user.uid)
      );

      return snapshot.exists()
        && snapshot.data()['active'] === true;

    } catch (error) {
      console.error(error);
      return false;
    }
  }
}