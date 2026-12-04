import Link from 'next/link';
import { ArrowRight, Clock3, Files, LockKeyhole } from 'lucide-react';
import TransferCard from '@/components/TransferCard';
import { BACHS_SUPPORTED_COUNTRIES } from '@/lib/currencies';
import { formatBytes } from '@/lib/formatters';
import { PLANS } from '@/lib/plans';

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
        className="mx-auto mt-20 max-w-5xl scroll-mt-24"
      >
        <SectionHeading
          eyebrow="How it works"
          title="A straightforward file handoff"
          description="Everything you need to get files from your device to the right people."
        />
        <ol className="mt-8 grid gap-7 border-t border-[#d4d4d8]/80 pt-6 sm:grid-cols-3 sm:gap-8">
          <li>
            <p className="mb-3 text-xs font-semibold tabular-nums text-[#047857]">01</p>
            <h3 className="text-base font-semibold text-[#161820]">Add your files</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#555761]">
              Browse or drag in documents, images, video, archives, and more.
            </p>
          </li>
          <li>
            <p className="mb-3 text-xs font-semibold tabular-nums text-[#047857]">02</p>
            <h3 className="text-base font-semibold text-[#161820]">Choose access</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#555761]">
              Set how long the transfer stays available. Add a password when needed.
            </p>
          </li>
          <li>
            <p className="mb-3 text-xs font-semibold tabular-nums text-[#047857]">03</p>
            <h3 className="text-base font-semibold text-[#161820]">Share the link</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#555761]">
              Copy one share link or show its QR code for a nearby recipient.
            </p>
          </li>
        </ol>
      </section>

      <section
        id="features"
        aria-labelledby="features-title"
        className="mx-auto mt-20 max-w-5xl scroll-mt-24"
      >
        <SectionHeading
          eyebrow="Made for everyday work"
          title="Room to send, with useful controls"
          description="From a single document to a complete project folder, the essentials stay close at hand."
        />
        <div className="mt-8 grid gap-7 border-y border-[#d4d4d8]/80 py-7 sm:grid-cols-3 sm:gap-8">
          <article>
            <Files className="mb-4 h-5 w-5 text-[#047857]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#161820]">Send large files</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#555761]">
              Free supports {formatBytes(PLANS.free.maxFileSizeBytes)} per file and{' '}
              {formatBytes(PLANS.free.maxTransferSizeBytes)} per transfer. Pro raises that to{' '}
              {formatBytes(PLANS.pro.maxFileSizeBytes)} per file and{' '}
              {formatBytes(PLANS.pro.maxTransferSizeBytes)} per transfer.
            </p>
          </article>
          <article>
            <Clock3 className="mb-4 h-5 w-5 text-[#047857]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#161820]">Choose when links expire</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#555761]">
              Free transfers can last up to {PLANS.free.expiryDays} days. Pro adds options up to{' '}
              {PLANS.pro.expiryDays} days.
            </p>
          </article>
          <article>
            <LockKeyhole className="mb-4 h-5 w-5 text-[#047857]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#161820]">Add a password</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#555761]">
              Set an optional password for recipients to enter before opening a transfer.
            </p>
          </article>
        </div>
      </section>

      <section
        id="supported-payments"
        aria-labelledby="supported-payments-title"
        className="mx-auto mt-20 max-w-5xl scroll-mt-24 rounded-3xl border border-[#d4d4d8]/80 bg-white/80 p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#047857]">
              Local Pro payments
            </p>
            <h2
              id="supported-payments-title"
              className="text-xl font-semibold tracking-tight text-[#161820] sm:text-2xl"
            >
              Pay in a familiar currency.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#555761]">
              One-time local-currency checkout is available in these {BACHS_SUPPORTED_COUNTRIES.length} countries.
              Monthly Pro subscriptions are billed in USD.
            </p>
          </div>
          <Link
            href="/plans"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#161820] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#2c2f3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
          >
            See plans
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2 border-t border-[#d4d4d8]/70 pt-5">
          {BACHS_SUPPORTED_COUNTRIES.map((country) => (
            <li
              key={country.name}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e4e7] bg-[#f7f7f8] px-3 py-1.5 text-xs font-medium text-[#555761]"
            >
              <span aria-hidden="true">{country.flag}</span>
              <span>{country.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-14 text-center">
        <p className="text-sm text-[#555761]">
          Need more room for your next handoff?
        </p>
        <Link
          href="/plans"
          className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#047857] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]/60"
        >
          Compare Free and Pro
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="max-w-2xl">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#047857]">
        {eyebrow}
      </p>
      <h2 className="text-xl font-semibold tracking-tight text-[#161820] sm:text-2xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#555761]">{description}</p>
    </header>
  );
}
