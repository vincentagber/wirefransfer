import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, QrCode, ExternalLink, RotateCcw, ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';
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

  const transferUrl = typeof window !== 'undefined' 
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
    <div className="flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300 w-full">
      {/* Success Badge */}
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#c5fb36]/15 border border-[#c5fb36]/30 flex items-center justify-center mb-3.5 sm:mb-4 shadow-[0_0_30px_rgba(197,251,54,0.2)]">
        <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7 text-[#c5fb36]" />
      </div>

      <h3 className="text-lg sm:text-[19px] font-bold text-white tracking-tight mb-1">
        Transfer Ready!
      </h3>
      <p className="text-xs text-neutral-400 mb-4 sm:mb-5 max-w-[280px]">
        Share this link with anyone to let them download your files.
      </p>

      {/* Share Link Box */}
      <div className="w-full bg-[#18191f] border border-white/[0.08] rounded-2xl p-1.5 sm:p-2 pl-3 sm:pl-3.5 flex items-center gap-2 mb-4">
        <span className="text-[11px] sm:text-xs text-neutral-300 truncate font-mono flex-1 text-left select-all">
          {transferUrl}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-semibold transition-all duration-150 flex-shrink-0 ${
            copied
              ? 'bg-[#c5fb36] text-black shadow-[0_0_20px_rgba(197,251,54,0.4)]'
              : 'bg-[#242630] hover:bg-[#2e313e] text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>

      {/* Meta Stats */}
      <div className="w-full grid grid-cols-3 gap-1.5 sm:gap-2 mb-4">
        <div className="bg-[#18191f] border border-white/[0.08] rounded-xl p-2 sm:p-2.5 flex flex-col items-center">
          <span className="text-[9.5px] sm:text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-0.5">Files</span>
          <span className="text-[11px] sm:text-[11.5px] font-bold text-neutral-200 truncate w-full text-center">{fileCount} ({formatBytes(totalSize)})</span>
        </div>

        <div className="bg-[#18191f] border border-white/[0.08] rounded-xl p-2 sm:p-2.5 flex flex-col items-center">
          <span className="text-[9.5px] sm:text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-0.5">Expires</span>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-neutral-400" />
            <span className="text-[11px] sm:text-[11.5px] font-bold text-neutral-200">{expiresIn}</span>
          </div>
        </div>

        <div className="bg-[#18191f] border border-white/[0.08] rounded-xl p-2 sm:p-2.5 flex flex-col items-center">
          <span className="text-[9.5px] sm:text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-0.5">Security</span>
          <div className="flex items-center gap-1">
            <ShieldCheck className={`w-3 h-3 ${hasPassword ? 'text-[#c5fb36]' : 'text-neutral-400'}`} />
            <span className="text-[11px] sm:text-[11.5px] font-bold text-neutral-200 truncate">
              {hasPassword ? 'Protected' : 'Public'}
            </span>
          </div>
        </div>
      </div>

      {/* QR Code toggle */}
      <div className="w-full mb-4">
        <button
          type="button"
          onClick={() => setShowQr(!showQr)}
          className="text-xs text-neutral-400 hover:text-white flex items-center justify-center gap-1.5 w-full py-1 transition-colors"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>{showQr ? 'Hide QR Code' : 'Show QR Code for Mobile'}</span>
        </button>

        {showQr && (
          <div className="mt-3 p-3.5 bg-white rounded-2xl inline-block shadow-2xl animate-in fade-in duration-200">
            <QRCodeSVG value={transferUrl} size={130} level="M" />
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="w-full flex flex-col gap-2">
        <a
          href={`/transfer/${transferId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 sm:py-3.5 px-4 bg-[#c5fb36] hover:bg-[#d4ff42] active:scale-[0.99] text-black font-semibold text-xs sm:text-sm rounded-2xl flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(197,251,54,0.35)]"
        >
          <span>View Transfer Page</span>
          <ExternalLink className="w-4 h-4" />
        </a>

        <button
          type="button"
          onClick={onReset}
          className="w-full py-2.5 px-4 bg-transparent hover:bg-white/5 text-neutral-400 hover:text-white text-xs font-medium rounded-xl flex items-center justify-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Transfer more files</span>
        </button>
      </div>
    </div>
  );
}
