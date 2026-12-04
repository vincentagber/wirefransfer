'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Crown, CreditCard, Loader2, Wallet } from 'lucide-react';
import { formatBytes } from '@/lib/formatters';
import type { BachsCurrencyCode } from '@/lib/currencies';
import {
  BACHS_CURRENCIES,
  DEFAULT_RECURRING_CURRENCY,
} from '@/lib/currencies';
import { PLANS, getOneTimePrice } from '@/lib/plans';

interface PlansClientProps {
  email: string | null;
  currentPlan: 'free' | 'pro';
  billingError: boolean;
}

export default function PlansClient({
  email,
  currentPlan,
  billingError,
}: PlansClientProps) {
  const router = useRouter();
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    billingError ? 'We could not load your plan. Please refresh and try again.' : null
  );
  const [oneTimeCurrency, setOneTimeCurrency] = useState<BachsCurrencyCode>(DEFAULT_RECURRING_CURRENCY);
  const proPlan = PLANS.pro;
  const oneTimePrice = getOneTimePrice(proPlan, oneTimeCurrency);

  const startCheckout = async (type: 'subscription' | 'one_time', currency: BachsCurrencyCode) => {
    if (!email) {
      router.push('/login?next=%2Fplans');
      return;
    }

    setIsStartingCheckout(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: 'pro', type, currency }),
      });
      const data: { checkoutUrl?: string; error?: string } = await response.json();
      if (!response.ok || !data.checkoutUrl) {
        throw new Error(data.error || 'Could not start checkout.');
      }

      window.location.assign(data.checkoutUrl);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not start checkout. Please try again.'
      );
      setIsStartingCheckout(false);
    }
  };

  return (
    <div className="w-full max-w-[920px] mx-auto py-5 sm:py-8 animate-subtle-in">
      <div className="mb-7 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#555761] transition-colors hover:text-[#161820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]/60"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to transfer
        </Link>
        {email ? (
          <span className="hidden max-w-[240px] truncate text-xs text-[#777982] sm:inline">
            Signed in as {email}
          </span>
        ) : (
          <Link
            href="/login?next=%2Fplans"
            className="text-sm font-semibold text-[#047857] hover:underline underline-offset-4"
          >
            Sign in
          </Link>
        )}
      </div>

      <header className="mx-auto mb-8 max-w-[620px] text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#059669]/20 bg-[#059669]/10 text-[#047857]">
          <Crown className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#047857]">
          Plans for every transfer
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#161820] sm:text-3xl">
          Send the files you need to send.
        </h1>
        <p className="mx-auto mt-3 max-w-[510px] text-sm leading-relaxed text-[#555761]">
          Keep using WireTransfer for free, or upgrade when your files need more room.
        </p>
      </header>

      {errorMessage && (
        <div
          role="alert"
          className="mx-auto mb-5 max-w-[740px] rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        <section
          aria-labelledby="free-plan-title"
          className="flex flex-col rounded-2xl border border-[#d4d4d8] bg-white p-5 shadow-[0_12px_36px_-24px_rgba(22,24,32,0.22)] sm:p-6"
        >
          <div>
            <p className="text-sm font-semibold text-[#161820]">For getting started</p>
            <h2 id="free-plan-title" className="mt-1 text-lg font-semibold tracking-tight">
              {PLANS.free.name}
            </h2>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="text-3xl font-semibold tracking-tight">$0</span>
              <span className="text-sm text-[#777982]">always free</span>
            </p>
          </div>

          <ul className="my-6 flex flex-1 flex-col gap-3 border-t border-[#d4d4d8]/70 pt-5 text-sm text-[#555761]">
            <PlanFeature>{formatBytes(PLANS.free.maxFileSizeBytes)} per file</PlanFeature>
            <PlanFeature>{formatBytes(PLANS.free.maxTransferSizeBytes)} per transfer</PlanFeature>
            <PlanFeature>{PLANS.free.expiryDays}-day transfer expiry</PlanFeature>
            <PlanFeature>Password protection</PlanFeature>
          </ul>

          <Link
            href="/"
            className={`inline-flex h-11 w-full items-center justify-center rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]/60 ${
              currentPlan === 'free'
                ? 'border-[#d4d4d8] bg-[#f7f7f8] text-[#555761]'
                : 'border-[#d4d4d8] text-[#161820] hover:bg-[#f7f7f8]'
            }`}
          >
            {currentPlan === 'free' ? 'Current plan' : 'Back to transfers'}
          </Link>
        </section>

        <section
          aria-labelledby="pro-plan-title"
          className="relative flex flex-col rounded-2xl border border-[#059669]/45 bg-white p-5 shadow-[0_18px_48px_-28px_rgba(5,150,105,0.32)] sm:p-6"
        >
          <span className="absolute right-5 top-5 rounded-full bg-[#059669]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#047857]">
            Larger transfers
          </span>
          <div>
            <p className="text-sm font-semibold text-[#161820]">For sending more</p>
            <h2 id="pro-plan-title" className="mt-1 text-lg font-semibold tracking-tight">
              {PLANS.pro.name}
            </h2>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="text-3xl font-semibold tracking-tight">
                ${PLANS.pro.priceUsd}
              </span>
              <span className="text-sm text-[#777982]">/ month</span>
            </p>
          </div>

          <ul className="my-6 flex flex-1 flex-col gap-3 border-t border-[#d4d4d8]/70 pt-5 text-sm text-[#555761]">
            <PlanFeature>{formatBytes(PLANS.pro.maxFileSizeBytes)} per file</PlanFeature>
            <PlanFeature>{formatBytes(PLANS.pro.maxTransferSizeBytes)} per transfer</PlanFeature>
            <PlanFeature>{PLANS.pro.expiryDays}-day transfer expiry</PlanFeature>
            <PlanFeature>Password protection</PlanFeature>
          </ul>

          <button
            type="button"
            onClick={() => startCheckout('subscription', 'USD')}
            disabled={isStartingCheckout || billingError || currentPlan === 'pro'}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 text-sm font-semibold text-white shadow-cta transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {isStartingCheckout ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Opening secure checkout…</span>
              </>
            ) : currentPlan === 'pro' ? (
              'Pro plan active'
            ) : (
              <>
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                'Choose Pro (USD)'
              </>
            )}
          </button>
          <p className="mt-3 text-center text-[11px] leading-relaxed text-[#777982]">
            Secure recurring checkout powered by Bachs.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="one-time-title"
        className="mx-auto mb-8 max-w-[740px] rounded-2xl border border-[#d4d4d8] bg-white p-6 sm:p-8 shadow-[0_12px_36px_-24px_rgba(22,24,32,0.12)]"
      >
        <div className="mb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h3 id="one-time-title" className="text-sm font-semibold uppercase tracking-[0.12em] text-[#047857]">
              One-time payment
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-[#555761]">
              Pay once in your local currency. Cards, bank transfers &amp; mobile money.
            </p>
          </div>
          <div
            aria-live="polite"
            className="flex shrink-0 flex-col items-start gap-0.5 sm:items-end"
          >
            <span className="text-2xl font-semibold tabular-nums tracking-tight text-[#161820]">
              {oneTimePrice
                ? `${oneTimePrice.symbol}${oneTimePrice.amount.toLocaleString()}`
                : '—'}
            </span>
            <span className="text-[11px] text-[#777982]">
              {oneTimeCurrency} · one-time
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <p className="mb-2 text-xs font-medium text-[#555761]">Currency</p>
          <div
            aria-label="Payment currency"
            className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-[#e4e4e7] bg-[#f7f7f8] p-1 [scrollbar-width:thin]"
            role="radiogroup"
          >
            {Object.values(BACHS_CURRENCIES).map((currency) => {
              const isSelected = currency.code === oneTimeCurrency;
              return (
                <label
                  key={currency.code}
                  className={`relative inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#161820] text-white shadow-sm'
                      : 'text-[#555761] hover:bg-white hover:text-[#161820]'
                  }`}
                >
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="one-time-currency"
                    value={currency.code}
                    checked={isSelected}
                    onChange={() => setOneTimeCurrency(currency.code)}
                  />
                  <span aria-hidden="true">{currency.flag}</span>
                  <span>{currency.code}</span>
                  <span className="pointer-events-none absolute inset-0 rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-[#059669] peer-focus-visible:ring-offset-1" />
                </label>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => startCheckout('one_time', oneTimeCurrency)}
          disabled={
            isStartingCheckout ||
            billingError ||
            currentPlan === 'pro' ||
            !oneTimePrice
          }
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-3 text-sm font-semibold text-white shadow-cta transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 sm:mt-0"
        >
          <Wallet className="h-4 w-4" aria-hidden="true" />
          {isStartingCheckout ? (
            'Processing…'
          ) : oneTimePrice ? (
            <>
              Pay{' '}
              <span className="font-bold">
                {oneTimePrice.symbol}{oneTimePrice.amount.toLocaleString()}
              </span>{' '}
              once
            </>
          ) : (
            '—'
          )}
        </button>
        <p className="mt-5 text-[11px] leading-relaxed text-[#777982]">
          One-time payments are not recurring subscriptions. Recurring billing is available in USD
          through Bachs; local-currency recurring requires Bachs to enable it for your account.
        </p>
      </section>

      <p className="mx-auto mt-6 max-w-[700px] text-center text-xs leading-relaxed text-[#777982]">
        Pro access starts after Bachs confirms your subscription. You can close checkout without
        being charged.
      </p>
    </div>
  );
}

function PlanFeature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}
