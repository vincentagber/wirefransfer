import type { BachsCurrencyCode } from './currencies';

export type PlanId = 'free' | 'pro';

export interface PlanRecurring {
  priceUsd: number;
  currency: BachsCurrencyCode;
  billingPeriod: 'month' | null;
}

export interface PlanOneTimePrice {
  amount: number;
  currency: BachsCurrencyCode;
  symbol: string;
}

export interface Plan {
  id: PlanId;
  name: string;
  priceUsd: number;
  billingPeriod: 'month' | null;
  recurring: PlanRecurring;
  oneTimePrices: PlanOneTimePrice[];
  maxFileSizeBytes: number;
  maxTransferSizeBytes: number;
  maxFileCount: number;
  expiryDays: number;
}

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: 'free',
    name: 'Free',
    priceUsd: 0,
    billingPeriod: null,
    recurring: {
      priceUsd: 0,
      currency: 'USD',
      billingPeriod: null,
    },
    oneTimePrices: [],
    maxFileSizeBytes: 2 * 1024 ** 3,
    maxTransferSizeBytes: 3 * 1024 ** 3,
    maxFileCount: 100,
    expiryDays: 7,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    priceUsd: 10,
    billingPeriod: 'month',
    recurring: {
      priceUsd: 10,
      currency: 'USD',
      billingPeriod: 'month',
    },
    oneTimePrices: [
      { amount: 10, currency: 'USD', symbol: '$' },
      { amount: 15000, currency: 'NGN', symbol: '₦' },
      { amount: 150, currency: 'GHS', symbol: '₵' },
      { amount: 1300, currency: 'KES', symbol: 'KSh' },
      { amount: 26000, currency: 'TZS', symbol: 'TSh' },
      { amount: 37000, currency: 'UGX', symbol: 'USh' },
      { amount: 11000, currency: 'RWF', symbol: 'FR' },
      { amount: 17000, currency: 'MWK', symbol: 'MK' },
      { amount: 240, currency: 'ZMW', symbol: 'K' },
      { amount: 6000, currency: 'XAF', symbol: 'FCFA' },
      { amount: 6000, currency: 'XOF', symbol: 'CFA' },
    ],
    maxFileSizeBytes: 10 * 1024 ** 3,
    maxTransferSizeBytes: 20 * 1024 ** 3,
    maxFileCount: 100,
    expiryDays: 30,
  },
};

export function getPlan(id: PlanId): Plan {
  return PLANS[id];
}

export function getOneTimePrice(plan: Plan, currencyCode: BachsCurrencyCode): PlanOneTimePrice | null {
  return (
    plan.oneTimePrices.find((price) => price.currency === currencyCode) ?? null
  );
}

export function hasActiveSubscription(status: string | null | undefined): boolean {
  return status === 'active' || status === 'trialing' || status === 'past_due';
}
