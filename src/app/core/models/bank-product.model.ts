export type BankProductType =
  | 'savings'
  | 'time-deposit'
  | 'ewallet';

export type TermUnit =
  | 'days'
  | 'months'
  | 'years';

export interface BankProductBase {
  providerId: string;
  name: string;
}

export type BankProductInput =
  | (
      BankProductBase & {
        type: 'savings' | 'ewallet';
      }
    )
  | (
      BankProductBase & {
        type: 'time-deposit';
        termValue: number;
        termUnit: TermUnit;
      }
    );

export type BankProduct = BankProductInput & {
  id: string;
};
