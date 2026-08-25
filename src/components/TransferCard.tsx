'use client';

import React, { useState, useRef } from 'react';
import { 
  ChevronDown, 
  Eye, 
  EyeOff, 
  Loader2, 
  AlertCircle, 
  Trash2,
  Sparkles,
  Plus
} from 'lucide-react';
import FileList from './FileList';
import FileDropzone from './FileDropzone';
import TransferSuccess from './TransferSuccess';
import { FileItemMeta, ExpiryOption } from '@/lib/types';
import { formatBytes } from '@/lib/formatters';
import { validateTransferFiles } from '@/lib/file-utils';

// Sample demo files matching reference screenshot for 1-click preview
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
    bufferBase64: 'PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTEyIDJMMiA3bDEwIDUgMTAtNS0xMC01eiIvPjwvc3ZnPg==',
  },
];

export default function TransferCard() {
  const [files, setFiles] = useState<FileItemMeta[]>([]);
  const [expiresIn, setExpiresIn] = useState<ExpiryOption>('1-week');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferProgress, setTransferProgress] = useState(0);
  const [createdTransferId, setCreatedTransferId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalSize = files.reduce((acc, f) => acc + f.size, 0);
  const fileCount = files.length;

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setErrorMessage(null);
  };

  const handleClearAll = () => {
    setFiles([]);
    setErrorMessage(null);
  };

  const handleLoadDemo = () => {
    setFiles(DEMO_FILES);
    setErrorMessage(null);
  };

  const handleFilesSelected = async (selectedFiles: FileList | File[]) => {
    setErrorMessage(null);
    const newFileMetas: FileItemMeta[] = [];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];

      try {
        const base64 = await readFileAsBase64(file);
        newFileMetas.push({
          id: `file_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          bufferBase64: base64,
        });
      } catch (err) {
        console.error('Error reading file:', file.name, err);
      }
    }

    const combined = [...files, ...newFileMetas];
    const validation = validateTransferFiles(combined);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Invalid file selection');
      return;
    }

    setFiles(combined);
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

    setIsTransferring(true);
    setTransferProgress(15);

    try {
      const progressInterval = setInterval(() => {
        setTransferProgress((prev) => (prev < 85 ? prev + 15 : prev));
      }, 150);

      const response = await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: files.map((f) => ({
            id: f.id,
            name: f.name,
            size: f.size,
            type: f.type,
            contentBase64: f.bufferBase64 || '',
          })),
          expiresIn,
          password: password.trim() ? password.trim() : undefined,
        }),
      });

      clearInterval(progressInterval);
      setTransferProgress(100);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to create transfer session');
      }

      const data = await response.json();
      setCreatedTransferId(data.id);
    } catch (err: any) {
      console.error('Transfer error:', err);
      setErrorMessage(err.message || 'An unexpected error occurred during transfer.');
    } finally {
      setIsTransferring(false);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setPassword('');
    setCreatedTransferId(null);
    setErrorMessage(null);
    setTransferProgress(0);
  };

  return (
    <div className="w-full max-w-[460px] mx-auto px-2 sm:px-0">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Main Glassmorphism Card */}
      <div className="w-full bg-[#131418]/95 backdrop-blur-2xl border border-white/[0.08] rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_20px_60px_-15px_rgba(0,0,0,0.9),0_0_40px_rgba(0,0,0,0.6)] text-white transition-all duration-300 box-border">
        {createdTransferId ? (
          <TransferSuccess
            transferId={createdTransferId}
            fileCount={fileCount}
            totalSize={totalSize}
            expiresIn={
              expiresIn === '1-day'
                ? '1 Day'
                : expiresIn === '3-days'
                ? '3 Days'
                : expiresIn === '2-weeks'
                ? '2 Weeks'
                : expiresIn === '1-month'
                ? '1 Month'
                : '1 Week'
            }
            hasPassword={!!password.trim()}
            onReset={handleReset}
          />
        ) : (
          <>
            {/* Header: Title & Pro Badge */}
            <div className="flex items-center justify-between gap-2 mb-4 sm:mb-5 select-none">
              <h2 className="text-lg sm:text-[20px] font-bold tracking-tight text-white truncate">
                Transfer Files
              </h2>

              <div className="flex items-center gap-2 flex-shrink-0">
                {files.length === 0 ? (
                  <button
                    type="button"
                    onClick={handleLoadDemo}
                    className="text-[11px] text-neutral-400 hover:text-[#c5fb36] flex items-center gap-1 transition-colors px-2 py-0.5 rounded-md hover:bg-white/5"
                    title="Load sample files matching reference design"
                  >
                    <Sparkles className="w-3 h-3 text-[#c5fb36]" />
                    <span>Demo</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-xs text-neutral-500 hover:text-red-400 flex items-center gap-1 transition-colors px-1.5 py-0.5 rounded hover:bg-white/5"
                    title="Remove all files"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
                <span className="text-xs sm:text-[13px] font-normal text-neutral-400 whitespace-nowrap">
                  Up to 5GB for Pro
                </span>
              </div>
            </div>

            {/* Error banner if any */}
            {errorMessage && (
              <div className="mb-4 p-3 bg-red-950/80 border border-red-800/80 rounded-xl flex items-start gap-2.5 text-xs text-red-200 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <span className="flex-1 leading-snug">{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="text-red-400 hover:text-white text-xs font-bold ml-1 p-1"
                >
                  ✕
                </button>
              </div>
            )}

            {/* File List or Dropzone */}
            <div className="mb-5 sm:mb-6">
              {files.length > 0 ? (
                <FileList
                  files={files}
                  onRemoveFile={handleRemoveFile}
                  onAddMoreFiles={() => fileInputRef.current?.click()}
                />
              ) : (
                <FileDropzone onFilesSelected={handleFilesSelected} />
              )}
            </div>

            {/* Controls: EXPIRES IN & PASSWORD (PRO) in 2 Columns */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 mb-5 sm:mb-6">
              {/* Expires In */}
              <div className="flex flex-col min-w-0">
                <label
                  htmlFor="expires-select"
                  className="text-[10.5px] sm:text-[11px] font-semibold tracking-wider text-neutral-400 uppercase mb-1.5 sm:mb-2 select-none truncate"
                >
                  EXPIRES IN
                </label>
                <div className="relative">
                  <select
                    id="expires-select"
                    value={expiresIn}
                    onChange={(e) => setExpiresIn(e.target.value as ExpiryOption)}
                    className="w-full h-10 sm:h-11 bg-[#18191f] hover:bg-[#1f2027] focus:bg-[#1f2027] border border-white/[0.08] focus:border-neutral-400 rounded-xl px-2.5 sm:px-3.5 pr-7 sm:pr-8 text-xs sm:text-[13.5px] font-medium text-neutral-100 appearance-none focus:outline-none transition-colors cursor-pointer"
                  >
                    <option value="1-day" className="bg-[#18191f] text-white">1 Day</option>
                    <option value="3-days" className="bg-[#18191f] text-white">3 Days</option>
                    <option value="1-week" className="bg-[#18191f] text-white">1 Week</option>
                    <option value="2-weeks" className="bg-[#18191f] text-white">2 Weeks</option>
                    <option value="1-month" className="bg-[#18191f] text-white">1 Month</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-400 absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2]" />
                </div>
              </div>

              {/* Password (Pro) */}
              <div className="flex flex-col min-w-0">
                <label
                  htmlFor="password-input"
                  className="text-[10.5px] sm:text-[11px] font-semibold tracking-wider text-neutral-400 uppercase mb-1.5 sm:mb-2 select-none flex items-center justify-between truncate"
                >
                  <span>PASSWORD (PRO)</span>
                </label>
                <div className="relative">
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Optional"
                    className="w-full h-10 sm:h-11 bg-[#18191f] hover:bg-[#1f2027] focus:bg-[#1f2027] border border-white/[0.08] focus:border-neutral-400 rounded-xl px-2.5 sm:px-3.5 pr-7 sm:pr-8 text-xs sm:text-[13.5px] text-neutral-100 placeholder:text-neutral-500 placeholder:font-normal focus:outline-none transition-colors"
                  />
                  {password.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.8]" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[1.8]" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Primary Action Button */}
            <div className="relative">
              <button
                type="button"
                disabled={isTransferring}
                onClick={handleTransfer}
                className={`w-full h-12 sm:h-13 py-3 sm:py-3.5 px-4 sm:px-6 rounded-2xl font-semibold text-xs sm:text-[14.5px] tracking-tight flex items-center justify-center transition-all duration-200 select-none ${
                  files.length === 0
                    ? 'bg-[#c5fb36] hover:bg-[#d4ff42] active:scale-[0.99] text-black shadow-[0_0_25px_rgba(197,251,54,0.3)] hover:shadow-[0_0_35px_rgba(197,251,54,0.5)] cursor-pointer'
                    : isTransferring
                    ? 'bg-[#c5fb36] text-black opacity-90 cursor-wait shadow-[0_0_25px_rgba(197,251,54,0.4)]'
                    : 'bg-[#c5fb36] hover:bg-[#d4ff42] active:scale-[0.99] text-black shadow-[0_0_25px_rgba(197,251,54,0.35)] hover:shadow-[0_0_35px_rgba(197,251,54,0.55)] cursor-pointer'
                }`}
              >
                {isTransferring ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    <span>Transferring {transferProgress}%...</span>
                  </div>
                ) : files.length === 0 ? (
                  <div className="flex items-center gap-1.5">
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Select Files to Transfer</span>
                  </div>
                ) : (
                  <span className="truncate">
                    Transfer {fileCount} {fileCount === 1 ? 'file' : 'files'} • {formatBytes(totalSize)}
                  </span>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Helper to convert browser File object to Base64
function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}
