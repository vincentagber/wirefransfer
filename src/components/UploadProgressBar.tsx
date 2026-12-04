'use client';

import React from 'react';
import { Loader2, CheckCircle2, X } from 'lucide-react';
import { formatBytes } from '@/lib/formatters';
import { UploadPhase, clampPercentage } from '@/lib/upload';

interface UploadProgressBarProps {
  percentage: number;
  phase: UploadPhase;
  loadedBytes?: number;
  totalBytes?: number;
  onCancel?: () => void;
  label?: string;
}

const PHASE_LABEL: Record<UploadPhase, string> = {
  reading: 'Preparing files...',
  uploading: 'Uploading transfer...',
  processing: 'Finalizing transfer...',
  complete: 'Upload complete',
};

export default function UploadProgressBar({
  percentage,
  phase,
  loadedBytes = 0,
  totalBytes = 0,
  onCancel,
  label,
}: UploadProgressBarProps) {
  const clamped = clampPercentage(percentage);
  const statusText = label || PHASE_LABEL[phase];
  const isComplete = phase === 'complete' || clamped === 100;

  return (
    <div
      className="w-full bg-[#d5d9db] border border-[#d5d9db] rounded-2xl p-3.5 animate-subtle-in"
      aria-live="polite"
    >
      {/* Top status row */}
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {isComplete ? (
            <CheckCircle2 className="w-4 h-4 text-[#0073b9] shrink-0" aria-hidden="true" />
          ) : (
            <Loader2 className="w-4 h-4 text-[#0073b9] animate-spin shrink-0" aria-hidden="true" />
          )}
          <span className="text-xs font-medium text-[#002342] truncate">
            {statusText}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono tabular-nums text-xs font-semibold text-[#0073b9]">
            {clamped}%
          </span>
          {onCancel && !isComplete && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cancel upload"
              title="Cancel upload"
              className="w-6 h-6 flex items-center justify-center rounded-md text-[#002342] hover:text-[#0073b9] hover:bg-[#e1d7ca] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0073b9]/60"
            >
              <X className="w-3.5 h-3.5 stroke-[2]" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div
        role="progressbar"
        aria-label={statusText}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="w-full h-2 rounded-full bg-[#d5d9db]/60 overflow-hidden"
      >
        <div
          className="h-full w-full rounded-full bg-[#0073b9] origin-left transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${clamped / 100})` }}
        />
      </div>

      {/* Byte Counter Footer */}
      {totalBytes > 0 && (
        <div className="flex items-center justify-between gap-2 mt-2 text-[11px] text-[#002342] font-mono tabular-nums">
          <span>
            {formatBytes(Math.min(loadedBytes, totalBytes))} of {formatBytes(totalBytes)}
          </span>
          <span className="text-[#002342]">
            {phase === 'processing' ? 'Encrypting & storing' : isComplete ? 'Done' : 'Sending'}
          </span>
        </div>
      )}
    </div>
  );
}
