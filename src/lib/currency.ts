import { CurrencyCode } from '../types/store';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  shortLabel: string;
  /** Conversion multiplier from base INR (1 INR = X currency) */
  rateFromInr: number;
  locale: string;
}

export const CURRENCY_STORAGE_KEY = 'mevique_currency_v1';

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'Indian Rupee (₹ INR)',
    shortLabel: 'INR ₹',
    rateFromInr: 1,
    locale: 'en-IN',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'US Dollar ($ USD)',
    shortLabel: 'USD $',
    rateFromInr: 0.012,
    locale: 'en-US',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'Euro (€ EUR)',
    shortLabel: 'EUR €',
    rateFromInr: 0.011,
    locale: 'en-IE',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'British Pound (£ GBP)',
    shortLabel: 'GBP £',
    rateFromInr: 0.0095,
    locale: 'en-GB',
  },
  AED: {
    code: 'AED',
    symbol: 'AED ',
    label: 'UAE Dirham (AED)',
    shortLabel: 'AED',
    rateFromInr: 0.044,
    locale: 'en-AE',
  },
};

export const CURRENCY_LIST: CurrencyMeta[] = [
  CURRENCIES.INR,
  CURRENCIES.USD,
  CURRENCIES.EUR,
  CURRENCIES.GBP,
  CURRENCIES.AED,
];

export function isValidCurrencyCode(val: unknown): val is CurrencyCode {
  return (
    val === 'INR' ||
    val === 'USD' ||
    val === 'EUR' ||
    val === 'GBP' ||
    val === 'AED'
  );
}

export function convertFromInr(
  amountInInr: number,
  targetCurrency: CurrencyCode
): number {
  const meta = CURRENCIES[targetCurrency] ?? CURRENCIES.INR;
  const converted = amountInInr * meta.rateFromInr;
  return Number(converted.toFixed(2));
}

export function formatCurrencyAmount(
  amountInCurrency: number,
  currency: CurrencyCode = 'INR',
  showDecimals = true
): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.INR;
  const digits =
    currency === 'INR' && !showDecimals && Number.isInteger(amountInCurrency)
      ? 0
      : showDecimals
      ? 2
      : currency === 'INR'
      ? 0
      : 2;

  const formattedNum = amountInCurrency.toLocaleString(meta.locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${meta.symbol}${formattedNum}`;
}

export function formatStorePrice(
  amountInInr: number,
  currency: CurrencyCode = 'INR',
  showDecimals = false
): string {
  const converted = convertFromInr(amountInInr, currency);
  return formatCurrencyAmount(converted, currency, showDecimals);
}

export function resolveOrderCurrency(
  explicitCurrency?: CurrencyCode,
  sampleTotal?: number
): CurrencyCode {
  if (explicitCurrency && isValidCurrencyCode(explicitCurrency)) {
    return explicitCurrency;
  }
  if (typeof sampleTotal === 'number' && sampleTotal > 0 && sampleTotal < 100) {
    return 'USD';
  }
  return 'INR';
}
