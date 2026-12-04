'use client';

import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { formatBytes } from '@/lib/formatters';
import { MAX_FREE_FILE_SIZE_BYTES, MAX_TOTAL_SIZE_BYTES } from '@/lib/file-utils';

interface FileDropzoneProps {
  onFilesSelected: (files: FileList | File[]) => void;
  isCompact?: boolean;
}

export default function FileDropzone({ onFilesSelected }: FileDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={handleInputChange}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />

      <button
        type="button"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        aria-label="Drop files here or click to browse"
        className={`group w-full relative flex flex-col items-center justify-center py-10 sm:py-12 px-5 rounded-2xl border border-dashed transition-all duration-150 cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0073b9]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
          isDragOver
            ? 'border-[#0073b9] bg-[#0073b9]/[0.06] scale-[0.995]'
            : 'border-[#d5d9db] hover:border-[#d5d9db] bg-[#d5d9db] hover:bg-white'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-3.5 transition-all duration-150 ${
            isDragOver
              ? 'bg-[#0073b9]/15 border-[#0073b9]/40 text-[#0073b9] -translate-y-0.5'
              : 'bg-[#0073b9]/10 border-[#0073b9]/20 text-[#0073b9] group-hover:bg-[#0073b9] group-hover:border-[#0073b9] group-hover:text-white group-hover:-translate-y-0.5'
          }`}
        >
          <Upload className="w-5 h-5 stroke-[2]" />
        </div>

        <p className="text-[14.5px] font-medium text-[#002342] leading-snug">
          {isDragOver ? (
            <span className="text-[#0073b9] font-semibold">Release to add files</span>
          ) : (
            <>
              <span className="text-[#0073b9] font-semibold group-hover:underline underline-offset-4">
                Browse files
              </span>{' '}
              <span className="text-[#002342]">or drag and drop</span>
            </>
          )}
        </p>

        <p className="text-xs text-[#002342] mt-1.5">
          Any format
          <span className="mx-1.5 text-[#d5d9db]" aria-hidden="true">·</span>
          <span className="font-medium tabular-nums text-[#002342]">
            {formatBytes(MAX_FREE_FILE_SIZE_BYTES)}
          </span>{' '}
          per file
          <span className="mx-1.5 text-[#d5d9db]" aria-hidden="true">·</span>
          <span className="font-medium tabular-nums text-[#002342]">
            {formatBytes(MAX_TOTAL_SIZE_BYTES)}
          </span>{' '}
          per transfer
        </p>
      </button>
    </div>
  );
}
