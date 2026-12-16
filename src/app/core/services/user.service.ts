import { Injectable } from '@angular/core';

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  runTransaction,
  setDoc,
  serverTimestamp,
  updateDoc,
  writeBatch
} from 'firebase/firestore';

import { db } from '../config/firebase.config';
import { AccountType, FinancialAccount } from '../models/account.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  async initializeUser(uid: string): Promise<void> {

    const userRef = doc(db, 'users', uid);

    await runTransaction(db, async (transaction) => {

      const snapshot = await transaction.get(userRef);

      if (!snapshot.exists()) {

        transaction.set(userRef, {
          onboardingCompleted: false,
          currency: 'PHP',
          createdAt: serverTimestamp()
        });

      }
    });
  }

  async getAccounts(uid: string): Promise<FinancialAccount[]> {
    const accountsRef = collection(db, 'users', uid, 'accounts');
    const snapshot = await getDocs(accountsRef);

    return snapshot.docs.map(accountDoc => {
      const data = accountDoc.data();

      return {
        id: accountDoc.id,
        name: String(data['name'] ?? 'Unnamed account'),
        type: data['type'] as AccountType,
        balanceInCentavos: Number(data['balanceInCentavos'] ?? 0),
        currency: String(data['currency'] ?? 'PHP')
      };
    });
  }

  async addAccount(
    uid: string,
    account: FinancialAccount
  ): Promise<void> {

    const accountRef = doc(
      db, 'users', uid, 'accounts', account.id
    );

    await setDoc(accountRef, { ...account });
  }

  async updateAccount(
    uid: string,
    account: FinancialAccount
  ): Promise<void> {

    const accountRef = doc(
      db, 'users', uid, 'accounts', account.id
    );

    await updateDoc(accountRef, { ...account });
  }

  async deleteAccount(
    uid: string,
    accountId: string
  ): Promise<void> {

    const accountRef = doc(
      db, 'users', uid, 'accounts', accountId
    );

    await deleteDoc(accountRef);
  }

  async completeOnboarding(
    uid: string,
    accounts: FinancialAccount[]
  ): Promise<void> {
    if (!uid.trim()) {
      throw new Error('A user ID is required.');
    }

    if (accounts.length === 0) {
      throw new Error('Select at least one account.');
    }

    for (const account of accounts) {
      if (
        !account.name.trim() ||
        !Number.isSafeInteger(account.balanceInCentavos) ||
        account.balanceInCentavos < 0 ||
        account.currency !== 'PHP'
      ) {
        throw new Error('One or more account details are invalid.');
      }
    }

    const batch = writeBatch(db);
    const userRef = doc(db, 'users', uid);
    const accountsRef = collection(db, 'users', uid, 'accounts');

    for (const account of accounts) {
      const accountRef = doc(accountsRef, account.id);

      batch.set(accountRef, {
        name: account.name.trim(),
        type: account.type,
        balanceInCentavos: account.balanceInCentavos,
        currency: account.currency,
        createdAt: serverTimestamp()
      });
    }

    batch.set(userRef, {
      onboardingCompleted: true,
      currency: 'PHP',
      updatedAt: serverTimestamp()
    }, { merge: true });

    await batch.commit();
  }
}
