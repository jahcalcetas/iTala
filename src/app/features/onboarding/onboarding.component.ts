import {
  Component,
  signal,
  computed,
  inject
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';

import {
  AccountOption,
  AccountType,
  FinancialAccount
} from '../../core/models/account.model';

import { UserService } from '../../core/services/user.service';
import { firebaseAuth } from '../../core/config/firebase.config';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './onboarding.component.html',
  styleUrl: './onboarding.component.scss'
})
export class OnboardingComponent {

  // Services

  private readonly router = inject(Router);
  private readonly userService = inject(UserService);

  // UI state

  readonly step = signal(1);
  readonly saving = signal(false);
  readonly errorMessage = signal('');

  // Available accounts

  readonly accounts = signal<AccountOption[]>([
    { id: 'bdo', name: 'BDO', type: 'bank' },
    { id: 'bpi', name: 'BPI', type: 'bank' },
    { id: 'ub', name: 'UnionBank', type: 'bank' },
    { id: 'mb', name: 'MariBank', type: 'bank' },
    { id: 'rcbc', name: 'RCBC', type: 'bank' },
    { id: 'metro', name: 'Metrobank', type: 'bank' },
    { id: 'gotyme', name: 'GoTyme', type: 'bank' },
    { id: 'cimb', name: 'CIMB', type: 'bank' },
    { id: 'sb', name: 'Security Bank', type: 'bank' },
    { id: 'own', name: 'OwnBank', type: 'bank' },
    { id: 'gcash', name: 'GCash', type: 'ewallet' },
    { id: 'maya', name: 'Maya', type: 'ewallet' },
    { id: 'shopee', name: 'ShopeePay', type: 'ewallet' },
    { id: 'grab', name: 'GrabPay', type: 'ewallet' },
    { id: 'cash', name: 'Cash on hand', type: 'cash' }
  ]);

  readonly selectedIds = signal<string[]>([]);

  readonly balances = signal<Record<string, number>>({});

  // Account categories

  readonly banks = computed(() =>
    this.accounts().filter(a => a.type === 'bank')
  );

  readonly wallets = computed(() =>
    this.accounts().filter(a => a.type === 'ewallet')
  );

  readonly cashAccounts = computed(() =>
    this.accounts().filter(a => a.type === 'cash')
  );

  readonly selectedAccounts = computed(() =>
    this.accounts().filter(a =>
      this.selectedIds().includes(a.id)
    )
  );

  // Balance calculations

  readonly totalCentavos = computed(() =>
    this.selectedAccounts().reduce(
      (total, account) =>
        total + (this.balances()[account.id] ?? 0),
      0
    )
  );

  readonly totalBalance = computed(() =>
    this.totalCentavos() / 100
  );

  // Form validation

  readonly canFinish = computed(() =>
    this.selectedAccounts().length > 0 &&
    this.selectedAccounts().every(account =>
      Number.isSafeInteger(this.balances()[account.id]) &&
      this.balances()[account.id] >= 0
    ) &&
    Number.isSafeInteger(this.totalCentavos())
  );

  // Account selection

  toggleAccount(id: string): void {

    this.selectedIds.update(ids =>
      ids.includes(id)
        ? ids.filter(item => item !== id)
        : [...ids, id]
    );

  }

  // Create custom account

  addCustomAccount(name: string, type: string): boolean {

    const trimmedName = name.trim();

    if (!trimmedName || trimmedName.length > 60) {
      return false;
    }

    if (
      type !== 'bank' &&
      type !== 'ewallet' &&
      type !== 'cash'
    ) {
      return false;
    }

    const account: AccountOption = {
      id: crypto.randomUUID(),
      name: trimmedName,
      type: type as AccountType
    };

    this.accounts.update(accounts => [
      ...accounts,
      account
    ]);

    this.selectedIds.update(ids => [
      ...ids,
      account.id
    ]);

    return true;
  }

  // Update starting balance

  updateBalance(id: string, value: string): void {

    const amount = Number(value);
    const centavos = Math.round(amount * 100);

    const validFormat =
      /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value);

    if (
      !validFormat ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      !Number.isSafeInteger(centavos)
    ) {

      this.balances.update(balances => {
        const updated = { ...balances };
        delete updated[id];
        return updated;
      });

      return;
    }

    this.balances.update(balances => ({
      ...balances,
      [id]: centavos
    }));

  }

  // Onboarding navigation

  nextStep(): void {

    if (this.selectedIds().length > 0) {
      this.step.set(2);
    }

  }

  previousStep(): void {

    if (!this.saving()) {
      this.step.set(1);
    }

  }

  // Save onboarding to Firebase

  async finishSetup(): Promise<void> {

    if (!this.canFinish() || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');

    try {

      await firebaseAuth.authStateReady();

      const user = firebaseAuth.currentUser;

      if (!user) {
        await this.router.navigate(['/login']);
        return;
      }

      const financialAccounts: FinancialAccount[] =
        this.selectedAccounts().map(account => ({
          ...account,
          balanceInCentavos: this.balances()[account.id],
          currency: 'PHP'
        }));

      console.table(
        financialAccounts.map(account => ({
          id: account.id,
          fields: Object.keys(account).join(', '),
          type: account.type,
          currency: account.currency,
          validBalance: Number.isSafeInteger(
            account.balanceInCentavos
          ) && account.balanceInCentavos >= 0
        }))
      );

      await this.userService.completeOnboarding(
        user.uid,
        financialAccounts
      );

      await this.router.navigate(['/dashboard']);

    } catch (error) {

      console.error('Onboarding failed:', error);

      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Unable to save your accounts. Please try again.'
      );

    } finally {

      this.saving.set(false);

    }

  }

}