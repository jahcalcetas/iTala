import { Timestamp } from 'firebase/firestore';

export type InterestCalculationType =
  | 'flat'
  | 'tiered';

export type CreditFrequency =
  | 'daily'
  | 'monthly'
  | 'quarterly'
  | 'annually';

export type DayBasis =
  | 360
  | 365
  | 366
  | 'actual';

export interface InterestTier {
  upperLimitInCentavos: number | null;
  annualRateBps: number;
}

export interface BankInterestRateInput {
  providerId: string;
  productId: string;
  bankName: string;
  productName: string;
  calculationType: InterestCalculationType;
  annualRateBps?: number;
  tiers?: InterestTier[];
  withholdingTaxBps: number;
  creditFrequency: CreditFrequency;
  dayBasis: DayBasis;
  effectiveFrom: string;
  sourceUrl: string;
}

export interface BankInterestRate
  extends Omit<
    BankInterestRateInput,
    'providerId' | 'calculationType' | 'withholdingTaxBps'
  > {
  id: string;
  providerId?: string;
  calculationType?: InterestCalculationType;
  withholdingTaxBps?: number;
  createdAt: Timestamp;
}

export interface InterestTierForm {
  upperLimit: number | null;
  annualRate: number | null;
}