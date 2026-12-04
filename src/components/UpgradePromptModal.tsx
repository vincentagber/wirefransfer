'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Crown, Loader2, X } from 'lucide-react';
import { formatBytes } from '@/lib/formatters';
import { MAX_FREE_FILE_SIZE_BYTES } from '@/lib/file-utils';
import { PLANS } from '@/lib/plans';

interface UpgradePromptModalProps {
  fileName: string;
  limitType: 'file' | 'transfer';
  isCheckingPlan: boolean;
  planCheckMessage: string | null;
  onCheckPlan: () => void;
  onClose: () => void;
}

export default function UpgradePromptModal({
  fileName,
  limitType,
  isCheckingPlan,
  planCheckMessage,
  onCheckPlan,
  onClose,
}: UpgradePromptModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
    if (!focusableElements?.length) return;

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#002342]/45 px-4 py-6 backdrop-blur-[2px] animate-subtle-in"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-modal-title"
        aria-describedby="upgrade-modal-description"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-[420px] rounded-2xl border border-[#d5d9db] bg-white p-6 text-[#002342] shadow-[0_24px_64px_-20px_rgba(0,35,66,0.38)] outline-none sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close upgrade prompt"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-[#002342] transition-colors hover:bg-[#d5d9db] hover:text-[#002342] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0073b9]/60"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#0073b9]/20 bg-[#0073b9]/10 text-[#0073b9]">
          <Crown className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#0073b9]">
          WireTransfer plans
        </p>
        <h2
          id="upgrade-modal-title"
          className="pr-8 text-xl font-semibold leading-tight tracking-tight"
        >
          {limitType === 'file' ? 'Need to send a bigger file?' : 'Need a larger transfer?'}
        </h2>
        <p
          id="upgrade-modal-description"
          className="mt-2 text-sm leading-relaxed text-[#002342]"
        >
          {limitType === 'file'
            ? `Files over ${formatBytes(MAX_FREE_FILE_SIZE_BYTES)} require an upgraded plan. Choose Pro to send files up to ${formatBytes(PLANS.pro.maxFileSizeBytes)}.`
            : `This transfer exceeds the Free plan’s ${formatBytes(PLANS.free.maxTransferSizeBytes)} total limit. Choose Pro to send up to ${formatBytes(PLANS.pro.maxTransferSizeBytes)}.`}
        </p>

        <div className="mt-5 rounded-xl border border-[#d5d9db] bg-[#d5d9db] px-4 py-3">
          <p className="truncate text-sm font-medium text-[#002342]" title={fileName}>
            {fileName}
          </p>
          <p className="mt-1 text-xs text-[#002342]">
            {limitType === 'file'
              ? `Free plan limit: ${formatBytes(MAX_FREE_FILE_SIZE_BYTES)} per file`
              : `Free plan limit: ${formatBytes(PLANS.free.maxTransferSizeBytes)} per transfer`}
          </p>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#002342]">
          Your selection is kept in this tab while you choose a plan.
        </p>

        {planCheckMessage && (
          <p role="status" className="mt-4 text-xs leading-relaxed text-[#002342]">
            {planCheckMessage}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/plans"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0073b9] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#002342] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0073b9] focus-visible:ring-offset-2"
          >
            View plans
          </Link>
          <button
            type="button"
            autoFocus
            disabled={isCheckingPlan}
            onClick={onCheckPlan}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#0073b9] transition-colors hover:bg-[#0073b9]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0073b9]/60 disabled:cursor-wait disabled:opacity-60"
          >
            {isCheckingPlan ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Checking plan…
              </>
            ) : (
              'I upgraded — continue'
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-full items-center justify-center rounded-xl text-sm font-medium text-[#002342] transition-colors hover:bg-[#d5d9db] hover:text-[#002342] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0073b9]/60"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
