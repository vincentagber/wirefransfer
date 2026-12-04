export type BachsCurrencyCode =
  | 'USD'
  | 'NGN'
  | 'GHS'
  | 'KES'
  | 'TZS'
  | 'UGX'
  | 'RWF'
  | 'MWK'
  | 'ZMW'
  | 'XAF'
  | 'XOF';

export type PaymentMethod = 'usd_cards' | 'ngn_cards' | 'ngn_bank_transfer' | 'mobile_money' | 'crypto';

export interface BachsCurrency {
  code: BachsCurrencyCode;
  name: string;
  country: string;
  flag: string;
  symbol: string;
  recurringSupported: boolean;
  oneTimeSupported: boolean;
  supportedPaymentMethods: PaymentMethod[];
}

export const BACHS_CURRENCIES: Record<BachsCurrencyCode, BachsCurrency> = {
  USD: {
    code: 'USD',
    name: 'US Dollar',
    country: 'United States',
    flag: '🇺🇸',
    symbol: '$',
    recurringSupported: true,
    oneTimeSupported: true,
    supportedPaymentMethods: ['usd_cards'],
  },
  NGN: {
    code: 'NGN',
    name: 'Nigerian Naira',
    country: 'Nigeria 🇳🇬',
    flag: '🇳🇬',
    symbol: '₦',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['ngn_cards', 'ngn_bank_transfer'],
  },
  GHS: {
    code: 'GHS',
    name: 'Ghanaian Cedi',
    country: 'Ghana 🇬🇭',
    flag: '🇬🇭',
    symbol: '₵',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
  KES: {
    code: 'KES',
    name: 'Kenyan Shilling',
    country: 'Kenya 🇰🇪',
    flag: '🇰🇪',
    symbol: 'KSh',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
  TZS: {
    code: 'TZS',
    name: 'Tanzanian Shilling',
    country: 'Tanzania 🇹🇿',
    flag: '🇹🇿',
    symbol: 'TSh',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
  UGX: {
    code: 'UGX',
    name: 'Ugandan Shilling',
    country: 'Uganda 🇺🇬',
    flag: '🇺🇬',
    symbol: 'USh',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
  RWF: {
    code: 'RWF',
    name: 'Rwandan Franc',
    country: 'Rwanda 🇷🇼',
    flag: '🇷🇼',
    symbol: 'FR',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
  MWK: {
    code: 'MWK',
    name: 'Malawian Kwacha',
    country: 'Malawi 🇲🇼',
    flag: '🇲🇼',
    symbol: 'MK',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
  ZMW: {
    code: 'ZMW',
    name: 'Zambian Kwacha',
    country: 'Zambia 🇿🇲',
    flag: '🇿🇲',
    symbol: 'K',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
  XAF: {
    code: 'XAF',
    name: 'Central African CFA Franc',
    country: 'Cameroon 🇨🇲',
    flag: '🇨🇲',
    symbol: 'FCFA',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
  XOF: {
    code: 'XOF',
    name: 'West African CFA Franc',
    country: 'Senegal 🇸🇳 / Ivory Coast 🇨🇮',
    flag: '🇸🇳',
    symbol: 'CFA',
    recurringSupported: false,
    oneTimeSupported: true,
    supportedPaymentMethods: ['mobile_money'],
  },
};

export const BACHS_SUPPORTED_COUNTRIES: {
  name: string;
  flag: string;
  currencyCode: BachsCurrencyCode;
}[] = [
  { name: 'Nigeria', flag: '🇳🇬', currencyCode: 'NGN' },
  { name: 'Ghana', flag: '🇬🇭', currencyCode: 'GHS' },
  { name: 'Kenya', flag: '🇰🇪', currencyCode: 'KES' },
  { name: 'Tanzania', flag: '🇹🇿', currencyCode: 'TZS' },
  { name: 'Uganda', flag: '🇺🇬', currencyCode: 'UGX' },
  { name: 'Rwanda', flag: '🇷🇼', currencyCode: 'RWF' },
  { name: 'Malawi', flag: '🇲🇼', currencyCode: 'MWK' },
  { name: 'Zambia', flag: '🇿🇲', currencyCode: 'ZMW' },
  { name: 'Cameroon', flag: '🇨🇲', currencyCode: 'XAF' },
  { name: 'Senegal', flag: '🇸🇳', currencyCode: 'XOF' },
  { name: 'Ivory Coast', flag: '🇨🇮', currencyCode: 'XOF' },
];

export function getCurrency(code: BachsCurrencyCode): BachsCurrency {
  return BACHS_CURRENCIES[code];
}

export function getCurrencyForCountry(countryName: string): BachsCurrencyCode | null {
  const match = BACHS_SUPPORTED_COUNTRIES.find((c) => c.name === countryName);
  return match ? match.currencyCode : null;
}

export function formatAmount(amount: number, code: BachsCurrencyCode): string {
  const currency = BACHS_CURRENCIES[code];
  return `${currency.symbol}${amount.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export const DEFAULT_RECURRING_CURRENCY: BachsCurrencyCode = 'USD';

export const RECURRING_SUPPORTED_CURRENCIES: BachsCurrencyCode[] = Object.entries(
  BACHS_CURRENCIES
)
  .filter(([, c]) => c.recurringSupported)
  .map(([code]) => code as BachsCurrencyCode);

export const ONE_TIME_SUPPORTED_CURRENCIES: BachsCurrencyCode[] = Object.entries(
  BACHS_CURRENCIES
)
  .filter(([, c]) => c.oneTimeSupported)
  .map(([code]) => code as BachsCurrencyCode);
