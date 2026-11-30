'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Eye,
  EyeOff,
  AlertCircle,
  Trash2,
  Files,
  Plus,
  X,
  Upload,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import FileList from './FileList';
import FileDropzone from './FileDropzone';
import TransferSuccess from './TransferSuccess';
import UploadProgressBar from './UploadProgressBar';
import { FileItemMeta, ExpiryOption } from '@/lib/types';
import { formatBytes, formatExpiryLabel } from '@/lib/formatters';
import { validateTransferFiles } from '@/lib/file-utils';
import { copyTextToClipboard } from '@/lib/clipboard';
import {
  readFileAsBase64WithProgress,
  uploadTransferWithProgress,
  UploadProgressState,
  calculateProgressPercentage,
} from '@/lib/upload';

// Sample demo files for instant 1-click preview
const DEMO_FILES: FileItemMeta[] = [
  {
    id: 'demo_1',
    name: 'Timesheet_Export_Yusuf_Odukoya_2026-08-20_20-14-12.xlsx',
    size: 19660, // 19.2 KB
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    bufferBase64: 'U0FNUExFX0VYQ0VM',
  },
  {
    id: 'demo_2',
    name: 'Timesheet_Export_Yusuf_Odukoya_2026-08-20_20-14-12.pdf',
    size: 16691, // 16.3 KB
    type: 'application/pdf',
    bufferBase64: 'U0FNUExFX1BERg==',
  },
  {
    id: 'demo_3',
    name: 'Business Plan- 100 Crosses Travel.docx',
    size: 57344, // 56.0 KB
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    bufferBase64: 'U0FNUExFX0RPQ1g=',
  },
  {
    id: 'demo_4',
    name: '5969020.svg',
    size: 572, // 572 B
    type: 'image/svg+xml',
    bufferBase64:
      'PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTEyIDJMMiA3bDEwIDUgMTAtNS0xMC01eiIvPjwvc3ZnPg==',
  },
];

const INITIAL_PROGRESS: UploadProgressState = {
  phase: 'uploading',
  percentage: 0,
  loadedBytes: 0,
  totalBytes: 0,
};

export default function TransferCard() {
  const [files, setFiles] = useState<FileItemMeta[]>([]);
  const [expiresIn, setExpiresIn] = useState<ExpiryOption>('1-week');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgressState>(INITIAL_PROGRESS);
  const [createdTransferId, setCreatedTransferId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCardDragOver, setIsCardDragOver] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const totalSize = files.reduce((acc, f) => acc + f.size, 0);
  const fileCount = files.length;
  const isBusy = isTransferring || isReadingFiles;

  const handleRemoveFile = (id: string) => {
    if (isBusy) return;
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setErrorMessage(null);
  };

  const handleClearAll = () => {
    if (isBusy) return;
    setFiles([]);
    setErrorMessage(null);
  };

  const handleLoadDemo = () => {
    if (isBusy) return;
    setFiles(DEMO_FILES);
    setErrorMessage(null);
  };

  const handleFilesSelected = async (selectedFiles: FileList | File[]) => {
    if (isBusy) return;
    setErrorMessage(null);

    const fileArray = Array.from(selectedFiles);
    if (fileArray.length === 0) return;

    const batchTotalBytes = fileArray.reduce((sum, f) => sum + (f.size || 0), 0);
    let completedBytes = 0;

    setIsReadingFiles(true);
    setUploadProgress({
      phase: 'reading',
      percentage: 0,
      loadedBytes: 0,
      totalBytes: batchTotalBytes,
    });

    const newFileMetas: FileItemMeta[] = [];

    try {
      for (const file of fileArray) {
        try {
          const base64 = await readFileAsBase64WithProgress(file, (loaded) => {
            const totalLoaded = completedBytes + loaded;
            setUploadProgress({
              phase: 'reading',
              percentage: calculateProgressPercentage(totalLoaded, batchTotalBytes, true),
              loadedBytes: totalLoaded,
              totalBytes: batchTotalBytes,
            });
          });
          completedBytes += file.size || 0;
          newFileMetas.push({
            id: `file_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
            name: file.name,
            size: file.size,
            type: file.type || 'application/octet-stream',
            bufferBase64: base64,
          });
        } catch (err) {
          console.error('Error reading file:', file.name, err);
          completedBytes += file.size || 0;
        }
      }

      const combined = [...files, ...newFileMetas];
      const validation = validateTransferFiles(combined);
      if (!validation.valid) {
        setErrorMessage(validation.error || 'Invalid file selection');
        return;
      }

      setFiles(combined);
    } finally {
      setIsReadingFiles(false);
      setUploadProgress(INITIAL_PROGRESS);
    }
  };

  const handleCardDragOver = (e: React.DragEvent) => {
    if (files.length === 0 || createdTransferId || isBusy) return;
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragOver(true);
  };

  const handleCardDragLeave = (e: React.DragEvent) => {
    if (files.length === 0 || createdTransferId) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsCardDragOver(false);
  };

  const handleCardDrop = (e: React.DragEvent) => {
    if (files.length === 0 || createdTransferId || isBusy) return;
    e.preventDefault();
    e.stopPropagation();
    setIsCardDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelected(e.dataTransfer.files);
    }
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  const handleTransfer = async () => {
    setErrorMessage(null);

    if (files.length === 0) {
      fileInputRef.current?.click();
      return;
    }

    const validation = validateTransferFiles(files);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please select at least one file');
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsTransferring(true);
    setUploadProgress({
      phase: 'uploading',
      percentage: 0,
      loadedBytes: 0,
      totalBytes: totalSize,
    });

    try {
      const data = await uploadTransferWithProgress(
        {
          files: files.map((f) => ({
            id: f.id,
            name: f.name,
            size: f.size,
            type: f.type,
            contentBase64: f.bufferBase64 || '',
          })),
          expiresIn,
          password: password.trim() ? password.trim() : undefined,
        },
        {
          signal: controller.signal,
          onProgress: (state) => {
            setUploadProgress(state);
          },
        }
      );

      setCreatedTransferId(data.id);
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setErrorMessage('Upload was cancelled.');
      } else {
        console.error('Transfer error:', err);
        setErrorMessage(err?.message || 'An unexpected error occurred during transfer.');
      }
    } finally {
      abortControllerRef.current = null;
      setIsTransferring(false);
    }
  };

  const handleCopyLink = async (url: string) => {
    const ok = await copyTextToClipboard(url);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    if (ok) {
      setCopiedLink(true);
      setToastMessage('Share link copied to clipboard');
      toastTimerRef.current = setTimeout(() => {
        setCopiedLink(false);
        setToastMessage(null);
      }, 2800);
    } else {
      setErrorMessage('Could not copy link automatically. Please select and copy it manually.');
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setFiles([]);
    setPassword('');
    setShowPassword(false);
    setCreatedTransferId(null);
    setErrorMessage(null);
    setCopiedLink(false);
    setToastMessage(null);
    setUploadProgress(INITIAL_PROGRESS);
  };

  return (
    <div className="w-full max-w-[500px] mx-auto">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Primary Transfer Surface */}
      <section
        aria-label="File transfer"
        onDragOver={handleCardDragOver}
        onDragLeave={handleCardDragLeave}
        onDrop={handleCardDrop}
        className="relative w-full bg-[#121318]/92 backdrop-blur-2xl border border-white/[0.09] rounded-3xl p-5 sm:p-7 shadow-card text-zinc-100 box-border"
      >
        {/* Drag-to-append overlay when files are already staged */}
        {isCardDragOver && files.length > 0 && !createdTransferId && (
          <div className="absolute inset-2 z-30 rounded-[18px] bg-[#121318]/95 border-2 border-dashed border-[#c8fa37] flex flex-col items-center justify-center gap-2.5 pointer-events-none animate-subtle-in">
            <div className="w-12 h-12 rounded-xl bg-[#c8fa37]/15 border border-[#c8fa37]/40 flex items-center justify-center text-[#c8fa37]">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-white">Drop to add more files</p>
            <p className="text-xs text-zinc-400">Added directly to your current transfer</p>
          </div>
        )}

        {createdTransferId ? (
          <TransferSuccess
            transferId={createdTransferId}
            fileCount={fileCount}
            totalSize={totalSize}
            expiresIn={formatExpiryLabel(expiresIn)}
            hasPassword={!!password.trim()}
            copied={copiedLink}
            onCopyLink={handleCopyLink}
            onReset={handleReset}
          />
        ) : (
          <div className="animate-subtle-in">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-white/[0.07]">
              <div className="min-w-0">
                <h1 className="text-[19px] sm:text-[21px] font-semibold tracking-tight text-white leading-tight truncate">
                  Transfer files
                </h1>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {files.length === 0 ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleLoadDemo}
                    className="h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70 whitespace-nowrap disabled:opacity-50"
                  >
                    <Files className="w-3.5 h-3.5 text-[#c8fa37]" />
                    <span>Sample files</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleClearAll}
                    className="h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70 whitespace-nowrap disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear all</span>
                  </button>
                )}
              </div>
            </div>

            {/* Inline error banner */}
            {errorMessage && (
              <div
                role="alert"
                className="mb-4 px-3.5 py-2.5 bg-rose-950/70 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-100 animate-subtle-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span className="flex-1 leading-relaxed">{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  aria-label="Dismiss error"
                  className="w-6 h-6 -mr-1 -mt-0.5 flex items-center justify-center rounded-md text-rose-300 hover:text-white hover:bg-rose-500/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* File Staging Area */}
            <div className="mb-5">
              {files.length > 0 ? (
                <FileList
                  files={files}
                  onRemoveFile={handleRemoveFile}
                  onAddMoreFiles={() => fileInputRef.current?.click()}
                  disabled={isBusy}
                />
              ) : (
                <FileDropzone onFilesSelected={handleFilesSelected} />
              )}
            </div>

            {/* Transfer Settings */}
            <div className="pt-4 mb-5 border-t border-white/[0.07]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Expiration */}
                <div className="flex flex-col min-w-0">
                  <label
                    htmlFor="expires-select"
                    className="text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Expires in
                  </label>
                  <div className="relative">
                    <select
                      id="expires-select"
                      disabled={isBusy}
                      value={expiresIn}
                      onChange={(e) => setExpiresIn(e.target.value as ExpiryOption)}
                      className="w-full h-11 bg-[#181a21] hover:bg-[#1e212a] focus:bg-[#1e212a] border border-white/[0.09] hover:border-white/[0.16] focus:border-[#c8fa37]/70 focus:ring-2 focus:ring-[#c8fa37]/20 rounded-xl px-3.5 pr-9 text-[13.5px] font-medium text-zinc-100 appearance-none focus:outline-none transition-colors duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                    >
                      <option value="1-day" className="bg-[#181a21] text-zinc-100">
                        1 Day
                      </option>
                      <option value="3-days" className="bg-[#181a21] text-zinc-100">
                        3 Days
                      </option>
                      <option value="1-week" className="bg-[#181a21] text-zinc-100">
                        1 Week
                      </option>
                      <option value="2-weeks" className="bg-[#181a21] text-zinc-100">
                        2 Weeks
                      </option>
                      <option value="1-month" className="bg-[#181a21] text-zinc-100">
                        1 Month
                      </option>
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2]"
                    />
                  </div>
                </div>

                {/* Optional Password */}
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="password-input"
                      className="text-xs font-medium text-zinc-300 inline-flex items-center gap-1.5"
                    >
                      <span>Password</span>
                      {password.trim().length > 0 && (
                        <Lock className="w-3 h-3 text-[#c8fa37]" aria-hidden="true" />
                      )}
                    </label>
                    <span className="text-[11px] text-zinc-500">Optional</span>
                  </div>
                  <div className="relative">
                    <input
                      id="password-input"
                      disabled={isBusy}
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Add protection"
                      autoComplete="new-password"
                      className="w-full h-11 bg-[#181a21] hover:bg-[#1e212a] focus:bg-[#1e212a] border border-white/[0.09] hover:border-white/[0.16] focus:border-[#c8fa37]/70 focus:ring-2 focus:ring-[#c8fa37]/20 rounded-xl px-3.5 pr-10 text-[13.5px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none transition-colors duration-150 disabled:opacity-55 disabled:cursor-not-allowed"
                    />
                    {password.length > 0 && !isBusy && (
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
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
              </div>
            </div>

            {/* Real-time Browser API Upload / File-Read Progress Bar */}
            {(isTransferring || isReadingFiles) && (
              <div className="mb-4">
                <UploadProgressBar
                  percentage={uploadProgress.percentage}
                  phase={uploadProgress.phase}
                  loadedBytes={uploadProgress.loadedBytes}
                  totalBytes={uploadProgress.totalBytes}
                  onCancel={isTransferring ? handleCancelUpload : undefined}
                />
              </div>
            )}

            {/* Primary Action Button */}
            <button
              type="button"
              disabled={isBusy}
              onClick={handleTransfer}
              className={`w-full h-12 px-5 rounded-xl font-semibold text-[14.5px] tracking-tight flex items-center justify-center gap-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121318] whitespace-nowrap ${
                files.length === 0
                  ? 'bg-[#c8fa37] hover:bg-[#d4ff52] active:scale-[0.99] text-[#090a0d] shadow-cta cursor-pointer disabled:opacity-60'
                  : isBusy
                  ? 'bg-[#c8fa37]/80 text-[#090a0d] cursor-wait'
                  : 'bg-[#c8fa37] hover:bg-[#d4ff52] active:scale-[0.99] text-[#090a0d] shadow-cta cursor-pointer'
              }`}
            >
              {isTransferring ? (
                <span>Transfer in progress...</span>
              ) : isReadingFiles ? (
                <span>Preparing files...</span>
              ) : files.length === 0 ? (
                <>
                  <Plus className="w-4 h-4 stroke-[2.4] shrink-0" />
                  <span>Select files to transfer</span>
                </>
              ) : (
                <span className="truncate tabular-nums">
                  Transfer {fileCount} {fileCount === 1 ? 'file' : 'files'} ·{' '}
                  {formatBytes(totalSize)}
                </span>
              )}
            </button>
          </div>
        )}
      </section>

      {/* Clipboard Copy Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-12 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex items-center gap-2.5 pl-3.5 pr-2.5 py-2.5 bg-[#161820] border border-[#c8fa37]/40 rounded-xl shadow-card text-xs font-medium text-zinc-100 whitespace-nowrap animate-subtle-in"
          >
            <CheckCircle2 className="w-4 h-4 text-[#c8fa37] shrink-0" aria-hidden="true" />
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => {
                if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
                setToastMessage(null);
              }}
              aria-label="Dismiss notification"
              className="w-6 h-6 flex items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
