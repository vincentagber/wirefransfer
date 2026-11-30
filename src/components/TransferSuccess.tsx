'use client';

import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Copy,
  Check,
  QrCode,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Files,
} from 'lucide-react';
import { formatBytes } from '@/lib/formatters';

interface TransferSuccessProps {
  transferId: string;
  fileCount: number;
  totalSize: number;
  expiresIn: string;
  hasPassword: boolean;
  onReset: () => void;
}

export default function TransferSuccess({
  transferId,
  fileCount,
  totalSize,
  expiresIn,
  hasPassword,
  onReset,
}: TransferSuccessProps) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const transferUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/transfer/${transferId}`
      : `/transfer/${transferId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transferUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy link', err);
    }
  };

  return (
    <div className="flex flex-col items-center text-center animate-subtle-in w-full">
      {/* Confirmation Emblem */}
      <div
        aria-hidden="true"
        className="w-12 h-12 rounded-2xl bg-[#c8fa37]/12 border border-[#c8fa37]/30 flex items-center justify-center mb-4"
      >
        <CheckCircle2 className="w-6 h-6 text-[#c8fa37] stroke-[2]" />
      </div>

      <h1 className="text-[20px] sm:text-[22px] font-semibold text-white tracking-tight leading-tight">
        Transfer ready
      </h1>
      <p className="text-[13px] text-zinc-400 mt-1.5 mb-5 max-w-[320px] leading-relaxed">
        Share this link to give recipients instant access to your files.
      </p>

      {/* Share Link Control */}
      <div className="w-full bg-[#181a21] border border-white/[0.09] rounded-xl p-1.5 pl-3.5 flex items-center gap-2 mb-4">
        <span className="text-xs text-zinc-200 truncate font-mono flex-1 text-left select-all">
          {transferUrl}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className={`h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold transition-all duration-150 flex-shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37] ${
            copied
              ? 'bg-[#c8fa37] text-[#090a0d]'
              : 'bg-white/[0.08] hover:bg-white/[0.14] text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy link</span>
            </>
          )}
        </button>
      </div>

      {/* Unified Summary Strip (single container, hairline dividers, no nested cards) */}
      <div className="w-full grid grid-cols-3 divide-x divide-white/[0.08] bg-[#181a21] border border-white/[0.08] rounded-xl py-3 mb-4">
        <div className="px-2 flex flex-col items-center min-w-0">
          <span className="text-[11px] font-medium text-zinc-400 mb-1 inline-flex items-center gap-1">
            <Files className="w-3 h-3 text-zinc-500" aria-hidden="true" />
            <span>Files</span>
          </span>
          <span className="text-xs font-semibold text-zinc-100 font-mono tabular-nums truncate max-w-full">
            {fileCount} · {formatBytes(totalSize)}
          </span>
        </div>

        <div className="px-2 flex flex-col items-center min-w-0">
          <span className="text-[11px] font-medium text-zinc-400 mb-1 inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-zinc-500" aria-hidden="true" />
            <span>Expires</span>
          </span>
          <span className="text-xs font-semibold text-zinc-100 tabular-nums truncate max-w-full">
            {expiresIn}
          </span>
        </div>

        <div className="px-2 flex flex-col items-center min-w-0">
          <span className="text-[11px] font-medium text-zinc-400 mb-1 inline-flex items-center gap-1">
            <ShieldCheck
              className={`w-3 h-3 ${hasPassword ? 'text-[#c8fa37]' : 'text-zinc-500'}`}
              aria-hidden="true"
            />
            <span>Access</span>
          </span>
          <span className="text-xs font-semibold text-zinc-100 truncate max-w-full">
            {hasPassword ? 'Protected' : 'Open link'}
          </span>
        </div>
      </div>

      {/* QR Code Disclosure */}
      <div className="w-full mb-5 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setShowQr((prev) => !prev)}
          aria-expanded={showQr}
          className="h-9 text-xs font-medium text-zinc-400 hover:text-zinc-100 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg hover:bg-white/[0.04] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>{showQr ? 'Hide QR code' : 'Show QR code for mobile'}</span>
        </button>

        {showQr && (
          <div className="mt-3 p-3.5 bg-white rounded-2xl shadow-lg animate-subtle-in">
            <QRCodeSVG value={transferUrl} size={136} level="M" />
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="w-full flex flex-col gap-2 pt-4 border-t border-white/[0.07]">
        <a
          href={`/transfer/${transferId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-12 px-5 bg-[#c8fa37] hover:bg-[#d4ff52] active:scale-[0.99] text-[#090a0d] font-semibold text-[14.5px] tracking-tight rounded-xl shadow-cta inline-flex items-center justify-center gap-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121318] whitespace-nowrap"
        >
          <span>Open transfer page</span>
          <ExternalLink className="w-4 h-4 stroke-[2.2]" />
        </a>

        <button
          type="button"
          onClick={onReset}
          className="w-full h-10 px-4 bg-transparent hover:bg-white/[0.05] text-zinc-400 hover:text-zinc-100 text-xs font-medium rounded-xl inline-flex items-center justify-center gap-1.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Transfer more files</span>
        </button>
      </div>
    </div>
  );
}
