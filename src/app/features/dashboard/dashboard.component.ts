import {
  Component,
  OnInit,
  inject,
  signal,
  computed
} from '@angular/core';

import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { AdminService } from
  '../../core/services/admin.service';
import { UserService } from '../../core/services/user.service';
import {
  AccountType,
  FinancialAccount
} from '../../core/models/account.model';

import { firebaseAuth } from '../../core/config/firebase.config';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {

  readonly auth = inject(AuthService);

  private readonly adminService = inject(AdminService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  readonly accounts = signal<FinancialAccount[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly isAdminUser = signal(false);

  readonly hideBalance = signal(false);

  readonly activeView = signal<'overview' | 'accounts'>('overview');

  readonly editorOpen = signal(false);
  readonly editingId = signal<string | null>(null);

  readonly formName = signal('');
  readonly formType = signal<AccountType>('bank');
  readonly formBalance = signal('');

  readonly savingAccount = signal(false);
  readonly actionError = signal('');

  readonly canSaveAccount = computed(() => {

    const name = this.formName().trim();
    const balance = this.formBalance();

    const validFormat =
      /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(balance);

    return name.length > 0 &&
      name.length <= 60 &&
      validFormat &&
      Number(balance) >= 0 &&
      Number.isSafeInteger(
        Math.round(Number(balance) * 100)
      );
  });

  readonly firstName = computed(() =>
    this.auth.user()?.displayName?.split(' ')[0] || 'there'
  );

  readonly totalCentavos = computed(() =>
    this.accounts().reduce(
      (total, account) =>
        total + account.balanceInCentavos,
      0
    )
  );

  readonly totalBalance = computed(() =>
    this.totalCentavos() / 100
  );

  readonly distribution = computed(() => {

    const groups = [
      {
        type: 'bank',
        label: 'Bank accounts',
        color: '#1D6045'
      },
      {
        type: 'ewallet',
        label: 'E-wallets',
        color: '#E2B94E'
      },
      {
        type: 'cash',
        label: 'Cash',
        color: '#719D88'
      }
    ];

    return groups.map(group => {

      const centavos = this.accounts()
        .filter(account => account.type === group.type)
        .reduce(
          (sum, account) => sum + account.balanceInCentavos,
          0
        );

      return {
        ...group,
        amount: centavos / 100,
        percentage: this.totalCentavos() > 0
          ? centavos / this.totalCentavos() * 100
          : 0
      };
    });
  });

  ngOnInit(): void {
    void this.loadAccounts();
    void this.checkAdmin();
  }

  async checkAdmin(): Promise<void> {

    this.isAdminUser.set(
      await this.adminService.isAdmin()
    );
  }

  goToAdmin(): void {
    void this.router.navigate(['/admin']);
  }

  async loadAccounts(): Promise<void> {

    this.loading.set(true);
    this.errorMessage.set('');

    try {

      await firebaseAuth.authStateReady();

      const user = firebaseAuth.currentUser;

      if (!user) {
        await this.router.navigate(['/login']);
        return;
      }

      this.accounts.set(
        await this.userService.getAccounts(user.uid)
      );

    } catch (error) {

      console.error(error);
      this.errorMessage.set('Unable to load your accounts.');

    } finally {
      this.loading.set(false);
    }
  }

  openAddAccount(): void {

    this.editingId.set(null);

    this.formName.set('');
    this.formType.set('bank');
    this.formBalance.set('');

    this.actionError.set('');
    this.activeView.set('accounts');
    this.editorOpen.set(true);

    window.scrollTo({ top: 0 });
  }

  openEditAccount(account: FinancialAccount): void {

    this.editingId.set(account.id);

    this.formName.set(account.name);
    this.formType.set(account.type);

    this.formBalance.set(
      String(account.balanceInCentavos / 100)
    );

    this.actionError.set('');
    this.activeView.set('accounts');
    this.editorOpen.set(true);

    window.scrollTo({ top: 0 });
  }

  closeEditor(): void {

    if (!this.savingAccount()) {
      this.editorOpen.set(false);
      this.actionError.set('');
    }
  }

  setAccountType(value: string): void {

    if (
      value === 'bank' ||
      value === 'ewallet' ||
      value === 'cash'
    ) {
      this.formType.set(value);
    }
  }

  async saveAccount(): Promise<void> {

    if (!this.canSaveAccount() || this.savingAccount()) {
      return;
    }

    const user = firebaseAuth.currentUser;

    if (!user) {
      await this.router.navigate(['/login']);
      return;
    }

    this.savingAccount.set(true);
    this.actionError.set('');

    try {

      const editingId = this.editingId();

      const account: FinancialAccount = {
        id: editingId ?? crypto.randomUUID(),
        name: this.formName().trim(),
        type: this.formType(),
        balanceInCentavos:
          Math.round(Number(this.formBalance()) * 100),
        currency: 'PHP'
      };

      const updatedAccounts = editingId
        ? this.accounts().map(item =>
            item.id === editingId ? account : item
          )
        : [...this.accounts(), account];

      const total = updatedAccounts.reduce(
        (sum, item) => sum + item.balanceInCentavos,
        0
      );

      if (!Number.isSafeInteger(total)) {
        throw new Error('The total balance is too large.');
      }

      if (editingId) {

        await this.userService.updateAccount(
          user.uid,
          account
        );

      } else {

        await this.userService.addAccount(
          user.uid,
          account
        );

      }

      this.accounts.set(updatedAccounts);
      this.editorOpen.set(false);

    } catch (error) {

      console.error(error);

      this.actionError.set(
        'Unable to save account. Please try again.'
      );

    } finally {
      this.savingAccount.set(false);
    }
  }

  async removeAccount(account: FinancialAccount): Promise<void> {

    if (this.savingAccount()) {
      return;
    }

    const confirmed = window.confirm(
      `Remove ${account.name} from iTala? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    const user = firebaseAuth.currentUser;

    if (!user) {
      await this.router.navigate(['/login']);
      return;
    }

    this.savingAccount.set(true);
    this.actionError.set('');

    try {

      await this.userService.deleteAccount(
        user.uid,
        account.id
      );

      this.accounts.update(accounts =>
        accounts.filter(item => item.id !== account.id)
      );

    } catch (error) {

      console.error(error);

      this.actionError.set(
        'Unable to delete account. Please try again.'
      );

    } finally {
      this.savingAccount.set(false);
    }
  }

  toggleBalance(): void {
    this.hideBalance.update(value => !value);
  }

  async openAdminPortal(): Promise<void> {
    await this.router.navigate(['/admin']);
  }

  logout(): void {
    this.auth.logout()
      .then(() => this.router.navigate(['/login']))
      .catch(error => {
        console.error(error);
        this.errorMessage.set('Unable to sign out.');
      });
  }
}
