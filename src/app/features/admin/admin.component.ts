import {
  Component,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { InterestRateService } from
  '../../core/services/interest-rate.service';
import { BankProviderService } from
  '../../core/services/bank-provider.service';
import {
  BankProductService
} from '../../core/services/bank-product.service';
import {
  SearchSelectorComponent
} from '../../shared/components/search-selector/search-selector.component';
import {
  SearchOption
} from '../../shared/models/search-option.model';

import { BankProvider } from
  '../../core/models/bank-provider.model';
import {
  BankProduct,
  BankProductInput,
  BankProductType,
  TermUnit
} from '../../core/models/bank-product.model';
import {
  BankInterestRate,
  BankInterestRateInput,
  InterestCalculationType,
  InterestTier,
  InterestTierForm,
  CreditFrequency,
  DayBasis
} from '../../core/models/interest-rate.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    FormsModule,
    SearchSelectorComponent
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit {

  private readonly router = inject(Router);

  private readonly rateService =
    inject(InterestRateService);

  private readonly providerService =
    inject(BankProviderService);

  private readonly bankProductService =
    inject(BankProductService);

  readonly rates = signal<BankInterestRate[]>([]);
  readonly providers = signal<BankProvider[]>([]);
  readonly bankProducts = signal<BankProduct[]>([]);
  readonly showProductForm = signal(false);
  readonly activeProduct = signal<BankProduct | null>(null);
  readonly providerOptions = computed<SearchOption[]>(() =>
    this.providers().map(provider => ({
      id: provider.id,
      label: provider.name,
      keywords: provider.searchKeywords
    }))
  );

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly savingProduct = signal(false);
  readonly initializingProviders = signal(false);

  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly productError = signal('');
  readonly productSuccess = signal('');

  readonly revisionMode = signal(false);

  selectedProviderId = '';
  catalogProviderId = '';
  catalogProductName = '';
  catalogProductType: BankProductType = 'savings';
  catalogTermValue: number | null = null;
  catalogTermUnit: TermUnit = 'days';

  bankName = '';
  productName = '';
  productId = '';

  calculationType: InterestCalculationType = 'flat';
  annualRate: number | null = null;
  withholdingTax: number | null = null;
  creditFrequency: CreditFrequency = 'daily';
  dayBasis: DayBasis = 'actual';
  readonly maxTiers = 5;
  tiers: InterestTierForm[] = [
    { upperLimit: null, annualRate: null },
    { upperLimit: null, annualRate: null }
  ];

  effectiveFrom = '';
  sourceUrl = '';

  ngOnInit(): void {
    void this.loadRates();
    void this.loadProviders();
    void this.loadProducts();
  }

  async loadRates(): Promise<void> {

    this.loading.set(true);

    try {

      this.rates.set(
        await this.rateService.getRates()
      );

    } catch (error) {

      console.error(error);

      this.errorMessage.set(
        'Unable to retrieve interest rates.'
      );

    } finally {
      this.loading.set(false);
    }
  }

  async loadProviders(): Promise<void> {

    try {

      this.providers.set(
        await this.providerService.getProviders()
      );

    } catch (error) {

      console.error(error);

      this.errorMessage.set(
        'Unable to load bank providers.'
      );

    }
  }

  async loadProducts(): Promise<void> {

    try {

      const products =
        await this.bankProductService.getProducts();

      this.bankProducts.set(products);

    } catch (error) {

      console.error(error);

      this.productError.set(
        'Unable to load bank products.'
      );

    }
  }

  filteredProducts(): BankProduct[] {

    return this.bankProducts().filter(
      product =>
        product.providerId === this.catalogProviderId
    );

  }

  changeInstitution(providerId: string): void {

    this.catalogProviderId = providerId;

    this.activeProduct.set(null);
    this.showProductForm.set(false);

    this.productError.set('');
    this.productSuccess.set('');

    this.resetForm();

  }

  openProductForm(): void {

    if (!this.catalogProviderId) return;

    this.activeProduct.set(null);

    this.catalogProductName = '';
    this.changeProductType('savings');

    this.productError.set('');
    this.productSuccess.set('');

    this.showProductForm.set(true);

  }

  manageProductRate(product: BankProduct): void {

    this.resetForm();

    this.showProductForm.set(false);
    this.activeProduct.set(product);

    this.selectedProviderId = product.providerId;

    this.bankName = this.providers().find(
      provider => provider.id === product.providerId
    )?.name ?? '';

    this.productName = product.name;
    this.productId = product.id;

  }

  closeActiveForm(): void {

    this.showProductForm.set(false);
    this.activeProduct.set(null);

    this.resetForm();

  }

  filteredProductRates(): BankInterestRate[] {

    const productId = this.activeProduct()?.id;

    return this.rates().filter(
      rate => rate.productId === productId
    );

  }

  changeProductType(type: BankProductType): void {

    this.catalogProductType = type;

    this.catalogTermValue = null;
    this.catalogTermUnit = 'days';

    this.productError.set('');
  }

  async saveProduct(): Promise<void> {

    if (this.savingProduct()) return;

    this.productError.set('');
    this.productSuccess.set('');

    const name = this.catalogProductName.trim();

    const providerExists = this.providers().some(
      provider => provider.id === this.catalogProviderId
    );

    if (!providerExists) {
      this.productError.set('Please select an institution.');
      return;
    }

    if (!name || name.length > 80) {
      this.productError.set('Please enter a valid product name.');
      return;
    }

    let product: BankProductInput;

    if (this.catalogProductType === 'time-deposit') {

      const term = this.catalogTermValue;

      if (
        term === null ||
        !Number.isInteger(term) ||
        term <= 0 ||
        term > 3650
      ) {
        this.productError.set(
          'Please enter a valid term duration.'
        );

        return;
      }

      product = {
        providerId: this.catalogProviderId,
        name,
        type: 'time-deposit',
        termValue: term,
        termUnit: this.catalogTermUnit
      };

    } else {

      product = {
        providerId: this.catalogProviderId,
        name,
        type: this.catalogProductType
      };

    }

    this.savingProduct.set(true);

    try {

      await this.bankProductService.addProduct(product);

      this.productSuccess.set(
        'Product added successfully!'
      );

      this.catalogProductName = '';

      this.changeProductType('savings');

      await this.loadProducts();

      this.showProductForm.set(false);

    } catch (error) {

      this.productError.set(
        error instanceof Error
          ? error.message
          : 'Unable to save product.'
      );

    } finally {

      this.savingProduct.set(false);

    }
  }

  async initializeProviders(): Promise<void> {

    this.initializingProviders.set(true);
    this.errorMessage.set('');

    try {

      await this.providerService.seedProviders();

      await this.loadProviders();

    } catch (error) {

      console.error('Bank initialization failed:', error);

      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Unable to initialize bank providers.'
      );

    } finally {

      this.initializingProviders.set(false);

    }
  }

  selectProvider(id: string): void {

    this.selectedProviderId = id;

    const provider = this.providers().find(
      provider => provider.id === id
    );

    this.bankName = provider?.name ?? '';

    this.generateProductId();
  }

  generateProductId(): void {

    if (this.revisionMode()) {
      return;
    }

    this.productId =
      `${this.selectedProviderId}-${this.productName}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100);
  }

  changeCalculationType(
    type: InterestCalculationType
  ): void {

    if (this.calculationType === type) return;

    this.calculationType = type;
    this.annualRate = null;
    this.tiers = [
        { upperLimit: null, annualRate: null },
        { upperLimit: null, annualRate: null }
    ];
    this.errorMessage.set('');

  }

  addTier(): void {

    if (this.tiers.length >= this.maxTiers) return;

    this.tiers.splice(
        this.tiers.length - 1,
        0,
        { upperLimit: null, annualRate: null }
    );

  }

  removeTier(index: number): void {

    if (this.tiers.length <= 2) return;
    if (index < 0 || index >= this.tiers.length - 1) return;

    this.tiers.splice(index, 1);

  }

  private toBasisPoints(
    value: number | null
  ): number {

    if (
        value === null ||
        !Number.isFinite(value) ||
        value < 0 ||
        value > 100
    ) {
        throw new Error('Enter a valid percentage.');
    }

    const scaled = value * 100;
    const basisPoints = Math.round(scaled);

    if (Math.abs(scaled - basisPoints) > 0.000001) {
        throw new Error(
          'Percentages may only have two decimal places.'
        );
    }

    return basisPoints;
  }

  private buildInterestTiers(): InterestTier[] {

    if (
        this.tiers.length < 2 ||
        this.tiers.length > this.maxTiers
    ) {
        throw new Error('Enter between 2 and 5 tiers.');
    }

    let previousLimit = 0;

    return this.tiers.map((tier, index) => {

        const annualRateBps =
          this.toBasisPoints(tier.annualRate);

        const isLast =
          index === this.tiers.length - 1;

        if (isLast) {
          return {
            upperLimitInCentavos: null,
            annualRateBps
          };
        }

        if (
          tier.upperLimit === null ||
          !Number.isFinite(tier.upperLimit) ||
          tier.upperLimit <= 0
        ) {
          throw new Error(
            `Enter a valid balance limit for tier ${index + 1}.`
          );
        }

        const scaled = tier.upperLimit * 100;
        const limitInCentavos = Math.round(scaled);

        if (
          !Number.isSafeInteger(limitInCentavos) ||
          Math.abs(scaled - limitInCentavos) > 0.000001 ||
          limitInCentavos <= previousLimit
        ) {
          throw new Error(
            'Balance limits must increase and have at most two decimal places.'
          );
        }

        previousLimit = limitInCentavos;

        return {
          upperLimitInCentavos: limitInCentavos,
          annualRateBps
        };

    });

  }

  getRateDisplay(rate: BankInterestRate): string {

    if (rate.calculationType === 'tiered') {

        const rates = (rate.tiers ?? []).map(
          tier => tier.annualRateBps / 100
        );

        if (!rates.length) {
          return 'Rate not configured';
        }

        const min = Math.min(...rates);
        const max = Math.max(...rates);

        return `${min.toFixed(2)}% – ${max.toFixed(2)}%`;

    }

    if (rate.annualRateBps === undefined) {
        return 'Rate not configured';
    }

    return `${(rate.annualRateBps / 100).toFixed(2)}%`;

  }

  editRate(rate: BankInterestRate): void {

    const product = this.bankProducts().find(
        item => item.id === rate.productId
    );

    if (!product) {
        this.errorMessage.set(
          'This historical rate is not linked to a catalog product.'
        );
        return;
    }

    this.manageProductRate(product);

    this.revisionMode.set(true);

    this.calculationType =
        rate.calculationType ?? 'flat';

    this.annualRate =
        rate.annualRateBps !== undefined
          ? rate.annualRateBps / 100
          : null;

    this.withholdingTax =
        rate.withholdingTaxBps !== undefined
          ? rate.withholdingTaxBps / 100
          : null;

    if (
        this.calculationType === 'tiered' &&
        rate.tiers
    ) {
        this.tiers = rate.tiers.map(tier => ({
          upperLimit:
            tier.upperLimitInCentavos === null
              ? null
              : tier.upperLimitInCentavos / 100,
          annualRate: tier.annualRateBps / 100
        }));
    }

    this.creditFrequency = rate.creditFrequency;
    this.dayBasis = rate.dayBasis;
    this.sourceUrl = rate.sourceUrl;
    this.effectiveFrom = '';

    this.errorMessage.set('');
    this.successMessage.set('');

    window.scrollTo({ top: 0 });
  }

  resetForm(): void {

    this.revisionMode.set(false);

    this.bankName = '';
    this.productName = '';
    this.productId = '';
    this.selectedProviderId = '';

    this.calculationType = 'flat';
    this.annualRate = null;
    this.withholdingTax = null;
    this.creditFrequency = 'daily';
    this.dayBasis = 'actual';
    this.tiers = [
      { upperLimit: null, annualRate: null },
      { upperLimit: null, annualRate: null }
    ];

    this.effectiveFrom = '';
    this.sourceUrl = '';

    this.errorMessage.set('');
  }

  async saveRate(): Promise<void> {

    if (this.saving()) return;

    this.errorMessage.set('');
    this.successMessage.set('');

    const product = this.activeProduct();

    if (!product) {
      this.errorMessage.set('Please select a product.');
      return;
    }

    if (product.type === 'time-deposit') {
      this.errorMessage.set(
        'Time deposit configuration is not yet supported.'
      );
      return;
    }

    const provider = this.providers().find(
      item => item.id === product.providerId
    );

    if (!provider) {
      this.errorMessage.set('Institution not found.');
      return;
    }

    this.saving.set(true);

    try {

      const effectiveFrom = this.effectiveFrom.trim();

      if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveFrom)) {
        throw new Error('Enter a valid effective date.');
      }

      const effectiveDate = new Date(
        `${effectiveFrom}T00:00:00Z`
      );

      if (
        Number.isNaN(effectiveDate.getTime()) ||
        effectiveDate.toISOString().slice(0, 10)
          !== effectiveFrom
      ) {
        throw new Error('Invalid effective date.');
      }

      const sourceUrl = this.sourceUrl.trim();

      if (
        !/^https:\/\/\S+$/.test(sourceUrl) ||
        sourceUrl.length > 500
      ) {
        throw new Error(
          'Enter a valid HTTPS source URL.'
        );
      }

      new URL(sourceUrl);

      const rate: BankInterestRateInput = {
        providerId: product.providerId,
        productId: product.id,
        bankName: provider.name,
        productName: product.name,
        calculationType: this.calculationType,
        withholdingTaxBps:
          this.toBasisPoints(this.withholdingTax),
        creditFrequency: this.creditFrequency,
        dayBasis: this.dayBasis,
        effectiveFrom,
        sourceUrl
      };

      if (this.calculationType === 'flat') {
        rate.annualRateBps =
          this.toBasisPoints(this.annualRate);
      } else {
        rate.tiers = this.buildInterestTiers();
      }

      await this.rateService.addRate(rate);
      await this.loadRates();

      this.manageProductRate(product);

      this.successMessage.set(
        'Interest rate published successfully!'
      );

    } catch (error) {

      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Unable to publish interest rate.'
      );

    } finally {
      this.saving.set(false);
    }
  }

  goToDashboard(): void {
    void this.router.navigate(['/dashboard']);
  }
}
