import { Injectable } from '@angular/core';

import {
  collection,
  doc,
  getDocs,
  query,
  orderBy,
  runTransaction
} from 'firebase/firestore';

import { db } from '../config/firebase.config';

import { BankProvider } from '../models/bank-provider.model';

@Injectable({
  providedIn: 'root'
})
export class BankProviderService {

  private readonly collectionName = 'bankProviders';

  async getProviders(): Promise<BankProvider[]> {

    const providersQuery = query(
      collection(db, this.collectionName),
      orderBy('name')
    );

    const snapshot = await getDocs(providersQuery);

    return snapshot.docs.map(item => ({
      ...item.data(),
      id: item.id
    } as BankProvider));
  }

  async seedProviders(): Promise<void> {

    const providers: BankProvider[] = [
      {
        id: 'bdo',
        name: 'BDO',
        type: 'bank',
        searchKeywords: 'bdo banco de oro'
      },
      {
        id: 'bpi',
        name: 'BPI',
        type: 'bank',
        searchKeywords: 'bpi bank of the philippine islands'
      },
      {
        id: 'ub',
        name: 'UnionBank',
        type: 'bank',
        searchKeywords: 'unionbank union bank ub'
      },
      {
        id: 'mb',
        name: 'MariBank',
        type: 'bank',
        searchKeywords: 'maribank seabank sea bank'
      },
      {
        id: 'rcbc',
        name: 'RCBC',
        type: 'bank',
        searchKeywords: 'rcbc rizal commercial banking'
      },
      {
        id: 'metro',
        name: 'Metrobank',
        type: 'bank',
        searchKeywords: 'metrobank metro bank'
      },
      {
        id: 'gotyme',
        name: 'GoTyme',
        type: 'bank',
        searchKeywords: 'gotyme go tyme'
      },
      {
        id: 'cimb',
        name: 'CIMB',
        type: 'bank',
        searchKeywords: 'cimb'
      },
      {
        id: 'sb',
        name: 'Security Bank',
        type: 'bank',
        searchKeywords: 'security bank'
      },
      {
        id: 'own',
        name: 'OwnBank',
        type: 'bank',
        searchKeywords: 'ownbank own bank'
      },
      {
        id: 'gcash',
        name: 'GCash',
        type: 'ewallet',
        searchKeywords: 'gcash g cash'
      },
      {
        id: 'maya',
        name: 'Maya',
        type: 'ewallet',
        searchKeywords: 'maya paymaya'
      },
      {
        id: 'shopee',
        name: 'ShopeePay',
        type: 'ewallet',
        searchKeywords: 'shopeepay shopee pay'
      },
      {
        id: 'grab',
        name: 'GrabPay',
        type: 'ewallet',
        searchKeywords: 'grabpay grab pay'
      }
    ];

    for (const provider of providers) {

      const providerRef = doc(
        db,
        this.collectionName,
        provider.id
      );

      await runTransaction(db, async transaction => {

        const snapshot = await transaction.get(providerRef);

        if (!snapshot.exists()) {

          transaction.set(providerRef, {
            name: provider.name,
            type: provider.type,
            searchKeywords: provider.searchKeywords
          });

        }

      });
    }
  }
}