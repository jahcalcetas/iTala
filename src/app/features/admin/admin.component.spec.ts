import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Timestamp } from 'firebase/firestore';
import { BankProduct } from '../../core/models/bank-product.model';
import { BankInterestRate } from '../../core/models/interest-rate.model';
import { BankProvider } from '../../core/models/bank-provider.model';
import { AdminComponent } from './admin.component';

describe('AdminComponent', () => {
  let component: AdminComponent;
  let fixture: ComponentFixture<AdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters products by the selected institution', () => {
    component.bankProducts.set([
      {
        id: 'bdo-regular-savings',
        providerId: 'bdo',
        name: 'Regular Savings',
        type: 'savings'
      },
      {
        id: 'bpi-maxi-saver',
        providerId: 'bpi',
        name: 'Maxi Saver',
        type: 'savings'
      }
    ]);
    component.catalogProviderId = 'bdo';

    expect(component.filteredProducts().map(product => product.id))
      .toEqual(['bdo-regular-savings']);
  });

  it('sets the selected product details when managing its rate', () => {
    const product: BankProduct = {
      id: 'bdo-regular-savings',
      providerId: 'bdo',
      name: 'Regular Savings',
      type: 'savings'
    };
    const provider: BankProvider = {
      id: 'bdo',
      name: 'BDO',
      type: 'bank',
      searchKeywords: 'bdo'
    };
    component.providers.set([provider]);

    component.manageProductRate(product);

    expect(component.activeProduct()).toEqual(product);
    expect(component.selectedProviderId).toBe('bdo');
    expect(component.bankName).toBe('BDO');
    expect(component.productName).toBe('Regular Savings');
    expect(component.productId).toBe('bdo-regular-savings');

    component.closeActiveForm();

    expect(component.activeProduct()).toBeNull();
    expect(component.productId).toBe('');
  });

  it('filters rate history to the active product', () => {
    const product: BankProduct = {
      id: 'bdo-regular-savings',
      providerId: 'bdo',
      name: 'Regular Savings',
      type: 'savings'
    };
    const rate: BankInterestRate = {
      id: 'rate-1',
      providerId: 'bdo',
      productId: product.id,
      bankName: 'BDO',
      productName: product.name,
      annualRateBps: 400,
      creditFrequency: 'daily',
      dayBasis: 365,
      effectiveFrom: '2026-01-01',
      sourceUrl: 'https://example.com/rates',
      createdAt: Timestamp.now()
    };
    component.activeProduct.set(product);
    component.rates.set([
      rate,
      {
        ...rate,
        id: 'rate-2',
        productId: 'another-product'
      }
    ]);

    expect(component.filteredProductRates().map(item => item.id))
      .toEqual(['rate-1']);
  });

  it('formats flat and tiered rate displays', () => {
    expect(component.getRateDisplay({
      id: 'flat',
      providerId: 'bdo',
      productId: 'bdo-regular-savings',
      bankName: 'BDO',
      productName: 'Regular Savings',
      annualRateBps: 325,
      creditFrequency: 'daily',
      dayBasis: 'actual',
      effectiveFrom: '2026-01-01',
      sourceUrl: 'https://example.com/rates',
      createdAt: Timestamp.now()
    })).toBe('3.25%');

    expect(component.getRateDisplay({
      id: 'tiered',
      providerId: 'bdo',
      productId: 'bdo-regular-savings',
      bankName: 'BDO',
      productName: 'Regular Savings',
      calculationType: 'tiered',
      tiers: [
        { upperLimitInCentavos: 100000000, annualRateBps: 325 },
        { upperLimitInCentavos: null, annualRateBps: 375 }
      ],
      withholdingTaxBps: 2000,
      creditFrequency: 'daily',
      dayBasis: 'actual',
      effectiveFrom: '2026-01-01',
      sourceUrl: 'https://example.com/rates',
      createdAt: Timestamp.now()
    })).toBe('3.25% – 3.75%');
  });
});
