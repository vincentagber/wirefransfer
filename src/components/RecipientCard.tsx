'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Download,
  Lock,
  Unlock,
  Clock,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ShieldAlert,
  FileArchive,
  Eye,
  EyeOff,
} from 'lucide-react';
import FileIconBadge from './FileIconBadge';
import { TransferMetadataResponse } from '@/lib/types';
import { formatBytes, formatTimeRemaining } from '@/lib/formatters';
import Link from 'next/link';

interface RecipientCardProps {
  transferId: string;
}

function splitFileName(fileName: string): { base: string; ext: string } {
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex <= 0 || dotIndex < fileName.length - 8) {
    return { base: fileName, ext: '' };
  }
  return {
    base: fileName.slice(0, dotIndex),
    ext: fileName.slice(dotIndex),
  };
}

export default function RecipientCard({ transferId }: RecipientCardProps) {
  const [metadata, setMetadata] = useState<TransferMetadataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);

  const fetchMetadata = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/transfers/${transferId}`);
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Transfer not found or has expired');
      }
      const data: TransferMetadataResponse = await res.json();
      setMetadata(data);
      if (!data.hasPassword) {
        setIsUnlocked(true);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load transfer details');
    } finally {
      setLoading(false);
    }
  }, [transferId]);

  useEffect(() => {
    fetchMetadata();
  }, [fetchMetadata]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;

    setUnlocking(true);
    setError(null);

    try {
      const res = await fetch(`/api/transfers/${transferId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() }),
      });

      const data = await res.json();

      if (!res.ok || !data.valid) {
        throw new Error(data.error || 'Incorrect password');
      }

      setIsUnlocked(true);
    } catch (err: any) {
      setError(err.message || 'Failed to verify password');
    } finally {
      setUnlocking(false);
    }
  };

  const handleDownloadFile = async (fileId: string, fileName: string) => {
    setDownloadingFileId(fileId);
    setError(null);
    try {
      const downloadUrl = `/api/transfers/${transferId}/download/${fileId}${
        password ? `?pwd=${encodeURIComponent(password)}` : ''
      }`;

      const res = await fetch(downloadUrl);
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Download failed');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setError(err.message || 'Failed to download file');
    } finally {
      setDownloadingFileId(null);
    }
  };

  const handleDownloadAllZip = async () => {
    if (!metadata) return;
    setDownloadingZip(true);
    setError(null);

    try {
      const downloadUrl = `/api/transfers/${transferId}/download-all${
        password ? `?pwd=${encodeURIComponent(password)}` : ''
      }`;

      const res = await fetch(downloadUrl);
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to generate ZIP archive');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `WireTransfer_${transferId}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      setError(err.message || 'Failed to download ZIP');
    } finally {
      setDownloadingZip(false);
    }
  };

  /* Loading Skeleton matching card geometry */
  if (loading) {
    return (
      <div className="w-full max-w-[500px] mx-auto">
        <section
          aria-busy="true"
          aria-label="Loading transfer"
          className="w-full bg-[#121318]/92 backdrop-blur-2xl border border-white/[0.09] rounded-3xl p-5 sm:p-7 shadow-card"
        >
          <span className="sr-only">Loading transfer details</span>
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/[0.07]">
            <div className="h-6 w-40 rounded-lg bg-white/[0.07] animate-pulse" />
            <div className="h-4 w-24 rounded-md bg-white/[0.05] animate-pulse" />
          </div>
          <div className="flex flex-col gap-2 mb-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 px-3 py-2.5 bg-[#181a21] border border-white/[0.06] rounded-2xl"
              >
                <div className="w-10 h-10 rounded-[11px] bg-white/[0.06] animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-3/4 rounded bg-white/[0.07] animate-pulse" />
                  <div className="h-2.5 w-16 rounded bg-white/[0.05] animate-pulse" />
                </div>
                <div className="w-9 h-9 rounded-xl bg-white/[0.05] animate-pulse shrink-0" />
              </div>
            ))}
          </div>
          <div className="h-12 w-full rounded-xl bg-white/[0.07] animate-pulse" />
        </section>
      </div>
    );
  }

  /* Unavailable / Expired State */
  if (error && !metadata) {
    return (
      <div className="w-full max-w-[500px] mx-auto">
        <section
          aria-label="Transfer unavailable"
          className="w-full bg-[#121318]/92 backdrop-blur-2xl border border-white/[0.09] rounded-3xl p-6 sm:p-8 text-center text-zinc-100 shadow-card animate-subtle-in"
        >
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center mx-auto mb-4"
          >
            <ShieldAlert className="w-6 h-6 text-rose-400" />
          </div>
          <h1 className="text-[20px] font-semibold tracking-tight text-white mb-1.5">
            Transfer unavailable
          </h1>
          <p className="text-[13px] text-zinc-400 mb-6 max-w-[320px] mx-auto leading-relaxed">
            {error}
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 bg-[#c8fa37] hover:bg-[#d4ff52] active:scale-[0.99] text-[#090a0d] text-sm font-semibold rounded-xl shadow-cta transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121318] whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
            <span>Start a new transfer</span>
          </Link>
        </section>
      </div>
    );
  }

  if (!metadata) return null;

  const timeRemaining = formatTimeRemaining(metadata.expiresAt);

  return (
    <div className="w-full max-w-[500px] mx-auto">
      <section
        aria-label="Download transfer"
        className="w-full bg-[#121318]/92 backdrop-blur-2xl border border-white/[0.09] rounded-3xl p-5 sm:p-7 shadow-card text-zinc-100 box-border animate-subtle-in"
      >
        {/* Header with unboxed metadata */}
        <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-white/[0.07]">
          <h1 className="text-[19px] sm:text-[21px] font-semibold tracking-tight text-white leading-tight truncate">
            Ready to download
          </h1>
          <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
            <Clock className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
            <span>{timeRemaining.label}</span>
          </div>
        </div>

        {/* Inline error alert */}
        {error && (
          <div
            role="alert"
            className="mb-4 px-3.5 py-2.5 bg-rose-950/70 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-100 animate-subtle-in"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* Password Protection Gate */}
        {metadata.hasPassword && !isUnlocked ? (
          <form onSubmit={handleUnlock} className="flex flex-col items-center text-center pt-2 w-full">
            <div
              aria-hidden="true"
              className="w-12 h-12 rounded-2xl bg-[#181a21] border border-white/[0.1] flex items-center justify-center mb-4 text-[#c8fa37]"
            >
              <Lock className="w-5 h-5 stroke-[2]" />
            </div>

            <h2 className="text-base font-semibold text-white tracking-tight mb-1">
              Password protected transfer
            </h2>
            <p className="text-[13px] text-zinc-400 mb-5 max-w-[320px] leading-relaxed">
              Enter the password shared by the sender to access{' '}
              <span className="text-zinc-200 font-medium tabular-nums">
                {metadata.fileCount} {metadata.fileCount === 1 ? 'file' : 'files'}
              </span>{' '}
              ({formatBytes(metadata.totalSize)}).
            </p>

            <div className="w-full text-left mb-4">
              <label
                htmlFor="unlock-password"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Transfer password
              </label>
              <div className="relative">
                <input
                  id="unlock-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  autoFocus
                  className="w-full h-11 bg-[#181a21] hover:bg-[#1e212a] focus:bg-[#1e212a] border border-white/[0.09] hover:border-white/[0.16] focus:border-[#c8fa37]/70 focus:ring-2 focus:ring-[#c8fa37]/20 rounded-xl px-3.5 pr-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none transition-colors duration-150"
                />
                {password.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="w-8 h-8 flex items-center justify-center rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 stroke-[1.9]" />
                    ) : (
                      <Eye className="w-4 h-4 stroke-[1.9]" />
                    )}
                  </button>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={unlocking || !password.trim()}
              className="w-full h-12 px-5 bg-[#c8fa37] hover:bg-[#d4ff52] active:scale-[0.99] text-[#090a0d] font-semibold text-[14.5px] tracking-tight rounded-xl shadow-cta inline-flex items-center justify-center gap-2 transition-all duration-150 disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121318] whitespace-nowrap"
            >
              {unlocking ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#090a0d]" />
                  <span>Unlocking...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4 stroke-[2.2]" />
                  <span>Unlock files</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <>
            {/* Unlocked Files List */}
            <div className="mb-5">
              <div
                className="max-h-[290px] overflow-y-auto pr-1 flex flex-col gap-2 custom-scrollbar"
                aria-label="Files available for download"
              >
                {metadata.files.map((file) => {
                  const { base, ext } = splitFileName(file.name);
                  const isDownloadingThis = downloadingFileId === file.id;

                  return (
                    <div
                      key={file.id}
                      className="group flex items-center justify-between gap-3 px-3 py-2.5 bg-[#181a21] hover:bg-[#1e212a] border border-white/[0.07] hover:border-white/[0.12] rounded-2xl transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <FileIconBadge fileName={file.name} mimeType={file.type} />
                        <div className="flex flex-col min-w-0 flex-1">
                          <div
                            className="flex items-baseline min-w-0 text-[13.5px] font-medium text-zinc-100 leading-snug"
                            title={file.name}
                          >
                            <span className="truncate">{base}</span>
                            {ext && <span className="shrink-0">{ext}</span>}
                          </div>
                          <span className="font-mono tabular-nums text-[11.5px] text-zinc-400 mt-0.5 leading-tight">
                            {formatBytes(file.size)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isDownloadingThis}
                        onClick={() => handleDownloadFile(file.id, file.name)}
                        aria-label={`Download ${file.name}`}
                        title={`Download ${file.name}`}
                        className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl bg-white/[0.06] hover:bg-[#c8fa37] text-zinc-200 hover:text-[#090a0d] active:scale-95 transition-all duration-150 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37] disabled:opacity-60"
                      >
                        {isDownloadingThis ? (
                          <Loader2 className="w-4 h-4 animate-spin text-[#c8fa37]" />
                        ) : (
                          <Download className="w-4 h-4 stroke-[2]" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Primary Action: Download All as ZIP */}
            <div className="pt-4 border-t border-white/[0.07] flex flex-col gap-3">
              <button
                type="button"
                disabled={downloadingZip || metadata.isExpired}
                onClick={handleDownloadAllZip}
                className="w-full h-12 px-5 bg-[#c8fa37] hover:bg-[#d4ff52] active:scale-[0.99] text-[#090a0d] font-semibold text-[14.5px] tracking-tight rounded-xl shadow-cta inline-flex items-center justify-center gap-2 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121318] whitespace-nowrap"
              >
                {downloadingZip ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#090a0d]" />
                    <span>Preparing ZIP archive...</span>
                  </>
                ) : (
                  <>
                    <FileArchive className="w-4 h-4 stroke-[2.2] shrink-0" />
                    <span className="truncate tabular-nums">
                      Download all ({metadata.fileCount}{' '}
                      {metadata.fileCount === 1 ? 'file' : 'files'} ·{' '}
                      {formatBytes(metadata.totalSize)})
                    </span>
                  </>
                )}
              </button>

              <div className="text-center">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70"
                >
                  <span>Need to send files?</span>
                  <span className="text-[#c8fa37] font-medium hover:underline underline-offset-4">
                    Use WireTransfer
                  </span>
                </Link>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
