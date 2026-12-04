export type PlanId = 'free' | 'pro';

export const PLANS: Record<
  PlanId,
  {
    name: string;
    priceUsd: number;
    billingPeriod: 'month' | null;
    maxFileSizeBytes: number;
    maxTransferSizeBytes: number;
    maxFileCount: number;
    expiryDays: number;
  }
> = {
  free: {
    name: 'Free',
    priceUsd: 0,
    billingPeriod: null,
    maxFileSizeBytes: 3 * 1024 ** 3,
    maxTransferSizeBytes: 5 * 1024 ** 3,
    maxFileCount: 100,
    expiryDays: 7,
  },
  pro: {
    name: 'Pro',
    priceUsd: 9,
    billingPeriod: 'month',
    maxFileSizeBytes: 20 * 1024 ** 3,
    maxTransferSizeBytes: 50 * 1024 ** 3,
    maxFileCount: 100,
    expiryDays: 30,
  },
};

export function hasActiveSubscription(status: string | null | undefined): boolean {
  return status === 'active' || status === 'trialing' || status === 'past_due';
}
