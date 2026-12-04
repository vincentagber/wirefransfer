import Link from 'next/link';
import { ArrowRight, ChevronRight, Clock3, Files, LockKeyhole } from 'lucide-react';
import TransferCard from '@/components/TransferCard';
import { BACHS_SUPPORTED_COUNTRIES } from '@/lib/currencies';
import { formatBytes } from '@/lib/formatters';
import { PLANS } from '@/lib/plans';

const transferSteps = [
  {
    title: 'Add files',
    description: 'Choose files from your device or drag them into the transfer.',
  },
  {
    title: 'Set access',
    description: 'Choose an expiry and add a password when you need one.',
  },
  {
    title: 'Share one link',
    description: 'Copy the link or let recipients open it with a QR code.',
  },
];

export default function HomePage() {
  return (
    <div className="w-full max-w-6xl mx-auto py-5 sm:py-8">
      <section id="send-files" aria-labelledby="home-title" className="scroll-mt-24">
        <header className="mx-auto mb-7 max-w-[660px] text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#047857]">
            For freelancers, teams, and client handoffs
          </p>
          <h1
            id="home-title"
            className="text-3xl font-semibold tracking-tight text-[#161820] sm:text-4xl"
          >
            Send big files. Keep it simple.
          </h1>
          <p className="mx-auto mt-3 max-w-[560px] text-sm leading-relaxed text-[#555761]">
            Choose your files, set an expiry, and share one link with the people who need it.
          </p>
        </header>
        <TransferCard />
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-title"
        className="relative isolate mt-20 overflow-hidden rounded-[1.75rem] bg-[#2b1d17] px-5 py-9 text-[#f8f4ec] scroll-mt-24 sm:px-8 sm:py-11 lg:px-10 lg:py-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,rgba(248,244,236,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(248,244,236,0.05)_1px,transparent_1px)] [background-size:40px_40px]"
        />
        <div className="relative">
          <header className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(15rem,0.65fr)] md:items-end md:gap-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b8c6b7]">
                How it works
              </p>
              <h2
                id="how-it-works-title"
                className="mt-3 max-w-2xl font-serif text-3xl leading-tight tracking-tight text-[#fbf7f0] sm:text-4xl"
              >
                Upload. Set access. Share.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#e1d7ca] md:justify-self-end">
              Each transfer gets one share link, an expiry, and optional password protection.
            </p>
          </header>

          <ol
            aria-label="File transfer steps"
            className="mt-8 grid gap-5 sm:mt-10 md:grid-cols-3 md:gap-8"
          >
            {transferSteps.map((step, index) => (
              <li
                key={step.title}
                className="relative rounded-2xl border border-[#e9e0d4] bg-[#f8f4ec] p-5 text-[#201a16] sm:p-6"
              >
                <div className="mb-5 flex items-center gap-3">
                  <span className="font-serif text-2xl leading-none tabular-nums text-[#08734f]">
                    0{index + 1}
                  </span>
                  <span className="h-px flex-1 bg-[#d9cdbf]" />
                </div>
                <h3 className="text-base font-semibold tracking-tight sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5b5047]">
                  {step.description}
                </p>
                {index < transferSteps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-5 left-1/2 z-10 flex h-7 w-7 -translate-x-1/2 rotate-90 items-center justify-center rounded-full border border-[#d9cdbf] bg-[#f8f4ec] text-[#08734f] md:bottom-auto md:left-auto md:right-[-2rem] md:top-1/2 md:translate-x-0 md:-translate-y-1/2 md:rotate-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="features"
        aria-labelledby="features-title"
        className="mx-auto mt-20 max-w-5xl scroll-mt-24 rounded-[1.75rem] border border-[#e8e1d8] bg-[#f5f1eb] p-6 sm:p-8 lg:p-10"
      >
        <header className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(15rem,0.7fr)] md:items-end md:gap-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#047857]">
              Transfer controls
            </p>
            <h2
              id="features-title"
              className="mt-3 max-w-2xl font-serif text-2xl leading-tight tracking-tight text-[#201a16] sm:text-3xl"
            >
              Limits, expiry, and protection.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#5b5047] md:justify-self-end">
            Match your plan to your files, then choose an expiry and password if needed.
          </p>
        </header>

        <div className="mt-7 grid divide-y divide-[#d9d0c5] border-y border-[#d9d0c5] md:grid-cols-3 md:divide-x md:divide-y-0">
          <article className="py-5 md:pr-6 md:py-6">
            <Files className="mb-4 h-5 w-5 text-[#047857]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#201a16]">File and transfer limits</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5b5047]">
              Free: {formatBytes(PLANS.free.maxFileSizeBytes)} per file,{' '}
              {formatBytes(PLANS.free.maxTransferSizeBytes)} per transfer. Pro:{' '}
              {formatBytes(PLANS.pro.maxFileSizeBytes)} per file,{' '}
              {formatBytes(PLANS.pro.maxTransferSizeBytes)} per transfer.
            </p>
          </article>
          <article className="py-5 md:px-6 md:py-6">
            <Clock3 className="mb-4 h-5 w-5 text-[#047857]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#201a16]">A clear expiry</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5b5047]">
              Free links last up to {PLANS.free.expiryDays} days. Pro lets you choose up to{' '}
              {PLANS.pro.expiryDays} days.
            </p>
          </article>
          <article className="py-5 md:pl-6 md:py-6">
            <LockKeyhole className="mb-4 h-5 w-5 text-[#047857]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-[#201a16]">Optional password protection</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5b5047]">
              Add a password that recipients enter before opening the transfer.
            </p>
          </article>
        </div>
      </section>

      <section
        id="supported-payments"
        aria-labelledby="supported-payments-title"
        className="mx-auto mt-20 grid max-w-5xl scroll-mt-24 gap-8 rounded-[1.75rem] border border-[#e8e1d8] bg-[#fbfaf7] p-5 sm:p-7 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12 lg:p-8"
      >
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#047857]">
            Local Pro payments
          </p>
          <h2
            id="supported-payments-title"
            className="mt-3 font-serif text-2xl leading-tight tracking-tight text-[#201a16] sm:text-3xl"
          >
            Pay in local currency.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5b5047]">
            One-time Pro checkout is available in local currency across{' '}
            {BACHS_SUPPORTED_COUNTRIES.length} countries. Monthly Pro subscriptions are billed in USD.
          </p>
          <Link
            href="/plans"
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#161820] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2c2f3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
          >
            See plans
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </header>
        <ul className="grid grid-cols-1 self-start sm:grid-cols-2">
          {BACHS_SUPPORTED_COUNTRIES.map((country) => (
            <li
              key={country.name}
              className="flex min-w-0 items-center gap-2 border-b border-[#e4e4e7] py-3 text-sm text-[#3f4148] sm:pr-4"
            >
              <span aria-hidden="true">{country.flag}</span>
              <span className="truncate">{country.name}</span>
              <span className="ml-auto shrink-0 font-mono text-[11px] font-medium tracking-wide text-[#77736d]">
                {country.currencyCode}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
