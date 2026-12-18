import { Injectable } from '@angular/core';

import {
  collection,
  doc,
  getDocs,
  runTransaction
} from 'firebase/firestore';

import { db } from '../config/firebase.config';

import {
  BankProduct,
  BankProductInput
} from '../models/bank-product.model';

@Injectable({
  providedIn: 'root'
})
export class BankProductService {

  private readonly collectionName = 'bankProducts';

  async getProducts(): Promise<BankProduct[]> {

    const snapshot = await getDocs(
      collection(db, this.collectionName)
    );

    return snapshot.docs
      .map(item => ({
        ...item.data(),
        id: item.id
      }) as BankProduct)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async addProduct(
    product: BankProductInput
  ): Promise<string> {

    const name = product.name.trim();

    if (!name || name.length > 80) {
      throw new Error('Invalid product name.');
    }

    const productId = `${product.providerId}-${name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 100)
      .replace(/-$/, '');

    const productRef = doc(
      db,
      this.collectionName,
      productId
    );

    await runTransaction(db, async transaction => {

      const existingProduct =
        await transaction.get(productRef);

      if (existingProduct.exists()) {
        throw new Error('This product already exists.');
      }

      transaction.set(productRef, {
        ...product,
        name
      });

    });

    return productId;
  }
}
