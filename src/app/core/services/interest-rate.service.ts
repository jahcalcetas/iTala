import { Injectable } from '@angular/core';

import {
  collection,
  doc,
  getDocs,
  query,
  orderBy,
  runTransaction,
  serverTimestamp
} from 'firebase/firestore';

import { db } from '../config/firebase.config';

import {
  BankInterestRate,
  BankInterestRateInput
} from '../models/interest-rate.model';

@Injectable({
  providedIn: 'root'
})
export class InterestRateService {

  private readonly collectionName = 'bankInterestRates';

  async getRates(): Promise<BankInterestRate[]> {

    const rateQuery = query(
      collection(db, this.collectionName),
      orderBy('effectiveFrom', 'desc')
    );

    const snapshot = await getDocs(rateQuery);

    return snapshot.docs.map(item => ({
      ...item.data(),
      id: item.id
    } as BankInterestRate));
  }

  async addRate(rate: BankInterestRateInput): Promise<void> {

    const rateId =
      `${rate.productId}_${rate.effectiveFrom}`;

    const rateRef = doc(
      db,
      this.collectionName,
      rateId
    );

    await runTransaction(db, async transaction => {

      const snapshot = await transaction.get(rateRef);

      if (snapshot.exists()) {
        throw new Error(
          'A rate already exists for this product and effective date.'
        );
      }

      transaction.set(rateRef, {
        ...rate,
        createdAt: serverTimestamp()
      });

    });
  }
}