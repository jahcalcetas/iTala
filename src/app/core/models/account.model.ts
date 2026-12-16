export type AccountType =
  | 'bank'
  | 'ewallet'
  | 'cash';

export interface AccountOption {
  id: string;
  name: string;
  type: AccountType;
}

export interface FinancialAccount extends AccountOption {
  balanceInCentavos: number;
  currency: string;
}
