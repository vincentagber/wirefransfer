'use client';

import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Lock, 
  Unlock, 
  Clock, 
  AlertCircle, 
  Loader2, 
  ArrowLeft,
  ShieldAlert,
  FileArchive
} from 'lucide-react';
import FileIconBadge from './FileIconBadge';
import { TransferMetadataResponse } from '@/lib/types';
import { formatBytes, formatTimeRemaining, truncateFileName } from '@/lib/formatters';
import Link from 'next/link';

interface RecipientCardProps {
  transferId: string;
}

export default function RecipientCard({ transferId }: RecipientCardProps) {
  const [metadata, setMetadata] = useState<TransferMetadataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);

  useEffect(() => {
    fetchMetadata();
  }, [transferId]);

  const fetchMetadata = async () => {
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
  };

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
    try {
      const downloadUrl = `/api/transfers/${transferId}/download/${fileId}${password ? `?pwd=${encodeURIComponent(password)}` : ''}`;
      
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
      const downloadUrl = `/api/transfers/${transferId}/download-all${password ? `?pwd=${encodeURIComponent(password)}` : ''}`;
      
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

  if (loading) {
    return (
      <div className="w-full max-w-[460px] mx-auto bg-[#14151a]/95 border border-white/[0.08] rounded-[24px] sm:rounded-[26px] p-8 sm:p-10 flex flex-col items-center justify-center text-white shadow-2xl">
        <Loader2 className="w-8 h-8 animate-spin text-[#c5fb36] mb-3" />
        <p className="text-xs sm:text-sm text-neutral-400">Loading transfer details...</p>
      </div>
    );
  }

  if (error && !metadata) {
    return (
      <div className="w-full max-w-[460px] mx-auto bg-[#14151a]/95 border border-white/[0.08] rounded-[24px] sm:rounded-[26px] p-6 sm:p-8 text-center text-white shadow-2xl">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-red-950/70 border border-red-800/80 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6 sm:w-7 sm:h-7 text-red-400" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold mb-2">Transfer Unavailable</h2>
        <p className="text-xs text-neutral-400 mb-6">{error}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-[#181920] hover:bg-[#22242c] border border-white/[0.08] text-xs font-semibold rounded-xl text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go to WireTransfer</span>
        </Link>
      </div>
    );
  }

  if (!metadata) return null;

  const timeRemaining = formatTimeRemaining(metadata.expiresAt);

  return (
    <div className="w-full max-w-[460px] mx-auto px-2 sm:px-0">
      <div className="w-full bg-[#14151a]/95 backdrop-blur-xl border border-white/[0.08] rounded-[24px] sm:rounded-[26px] p-5 sm:p-7 shadow-[0_25px_70px_rgba(0,0,0,0.85)] text-white box-border">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-4 sm:mb-5 select-none">
          <h2 className="text-lg sm:text-[19.5px] font-bold tracking-tight text-white truncate">
            Ready to Download
          </h2>
          <div className="flex items-center gap-1.5 text-[11px] sm:text-[12px] text-neutral-400 bg-[#181920] border border-white/[0.08] px-2.5 py-0.5 rounded-full flex-shrink-0">
            <Clock className="w-3 h-3 text-neutral-400" />
            <span>{timeRemaining.label}</span>
          </div>
        </div>

        {/* Error message if any */}
        {error && (
          <div className="mb-4 p-3 bg-red-950/80 border border-red-800/80 rounded-xl flex items-start gap-2 text-xs text-red-200 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {/* Password Protection Gate */}
        {metadata.hasPassword && !isUnlocked ? (
          <form onSubmit={handleUnlock} className="flex flex-col items-center text-center py-4 w-full">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#1d1f27] border border-[#2f313e] flex items-center justify-center mb-4 text-[#c5fb36]">
              <Lock className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>

            <h3 className="text-sm sm:text-base font-semibold text-white mb-1">
              Password Protected Transfer
            </h3>
            <p className="text-xs text-neutral-400 mb-4 sm:mb-5 max-w-[280px]">
              The sender protected this transfer with a password. Enter it below to access the files.
            </p>

            <div className="w-full mb-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter transfer password"
                className="w-full h-10 sm:h-11 bg-[#18191f] border border-white/[0.08] focus:border-neutral-400 rounded-xl px-3.5 text-xs sm:text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none transition-colors"
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={unlocking || !password.trim()}
              className="w-full h-11 sm:h-12 bg-[#c5fb36] hover:bg-[#d4ff42] text-black font-semibold text-xs sm:text-sm rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(197,251,54,0.35)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {unlocking ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>Unlocking...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlock Files</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <>
            {/* Unlocked Files List */}
            <div className="mb-5 sm:mb-6">
              <div className="max-h-[260px] sm:max-h-[290px] overflow-y-auto pr-1 sm:pr-1.5 flex flex-col gap-2 sm:gap-2.5 custom-scrollbar">
                {metadata.files.map((file) => (
                  <div
                    key={file.id}
                    className="group relative flex items-center justify-between p-2.5 sm:p-3 bg-[#18191f] hover:bg-[#1f2027] border border-white/[0.08] rounded-[16px] sm:rounded-[18px] transition-all duration-150"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
                      <FileIconBadge fileName={file.name} mimeType={file.type} />
                      <div className="flex flex-col min-w-0 flex-1">
                        <span
                          className="text-xs sm:text-[13.5px] font-medium text-neutral-100 truncate select-none leading-tight"
                          title={file.name}
                        >
                          {truncateFileName(file.name, 32)}
                        </span>
                        <span className="text-[11px] sm:text-[12px] text-neutral-500 font-normal tracking-tight mt-0.5 sm:mt-1 select-none">
                          {formatBytes(file.size)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={downloadingFileId === file.id}
                      onClick={() => handleDownloadFile(file.id, file.name)}
                      className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-xl bg-[#23252f] hover:bg-[#2e313e] text-neutral-300 hover:text-white transition-colors duration-150 flex-shrink-0 ml-2"
                      title={`Download ${file.name}`}
                    >
                      {downloadingFileId === file.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#c5fb36]" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Primary Action: Download All as ZIP */}
            <div className="flex flex-col gap-2.5 sm:gap-3">
              <button
                type="button"
                disabled={downloadingZip || metadata.isExpired}
                onClick={handleDownloadAllZip}
                className="w-full h-12 sm:h-13 py-3 sm:py-3.5 px-4 sm:px-6 bg-[#c5fb36] hover:bg-[#d4ff42] active:scale-[0.99] text-black font-semibold text-xs sm:text-[14.5px] rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(197,251,54,0.35)] hover:shadow-[0_0_35px_rgba(197,251,54,0.55)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloadingZip ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    <span>Preparing ZIP Archive...</span>
                  </>
                ) : (
                  <>
                    <FileArchive className="w-4 h-4 stroke-[2.3]" />
                    <span className="truncate">
                      Download All ({metadata.fileCount} files • {formatBytes(metadata.totalSize)})
                    </span>
                  </>
                )}
              </button>

              <div className="pt-1.5 sm:pt-2 text-center">
                <Link
                  href="/"
                  className="text-xs text-neutral-400 hover:text-white transition-colors"
                >
                  Want to send your own files? <span className="text-[#c5fb36] font-semibold underline underline-offset-2">Use WireTransfer</span>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
