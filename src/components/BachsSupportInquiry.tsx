'use client';

export default function BachsSupportInquiry() {
  const subject =
    'Clarification on Bachs recurring subscription capabilities for African markets';

  const body = `Hello Bachs Support,

We are building a SaaS platform and intend to implement country-specific subscription pricing.

We would like clarification on the following:

1. Can we create recurring subscriptions in NGN, GHS, KES, TZS, UGX and other supported local currencies?
2. If yes, which currencies currently support automatic recurring card billing?
3. Can we create multiple subscription prices for the same product, with different currencies and amounts?
4. Can customers from all 11 supported African countries subscribe and be automatically charged in their local currencies?
5. Is NGN recurring subscription billing available to all verified merchant accounts, or does it require special activation?

We would appreciate your confirmation of the currently supported capabilities and any account-specific requirements.

Thank you.`;

  const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <section className="rounded-xl border border-[#d4d4d8] bg-[#f7f7f8] p-5 sm:p-6 mb-8">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#047857]">
        Before going live — ask Bachs
      </p>
      <p className="mb-4 text-sm leading-relaxed text-[#555761]">
        Supporting 11 countries does not mean supporting 11 recurring subscription currencies. Bachs'
        recurring subscriptions are primarily supported on USD cards; NGN recurring is only available
        on accounts where Bachs has specifically enabled them. Confirm capabilities before localizing
        recurring prices.
      </p>
      <div className="rounded-lg border border-[#d4d4d8] bg-white p-4 sm:p-5 text-sm text-[#161820]">
        <p className="mb-2 font-medium text-[#047857]">Support message to copy:</p>
        <pre className="mb-3 overflow-auto rounded border border-[#e7e7ea] bg-[#f7f7f8] p-3 text-xs text-[#555761]">{body}</pre>
        <a
          href={mailto}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Open email draft
        </a>
      </div>
    </section>
  );
}
