'use client';

import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';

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
        className={`group w-full relative flex flex-col items-center justify-center py-10 sm:py-12 px-5 rounded-2xl border border-dashed transition-all duration-150 cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#121318] ${
          isDragOver
            ? 'border-[#c8fa37] bg-[#c8fa37]/[0.07] scale-[0.995]'
            : 'border-white/[0.14] hover:border-white/[0.28] bg-[#161820]/80 hover:bg-[#1a1c25]'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-3.5 transition-all duration-150 ${
            isDragOver
              ? 'bg-[#c8fa37]/15 border-[#c8fa37]/50 text-[#c8fa37] -translate-y-0.5'
              : 'bg-[#1e2029] border-white/[0.1] text-[#c8fa37] group-hover:border-[#c8fa37]/40 group-hover:-translate-y-0.5'
          }`}
        >
          <Upload className="w-5 h-5 stroke-[2]" />
        </div>

        <p className="text-[14.5px] font-medium text-zinc-100 leading-snug">
          {isDragOver ? (
            <span className="text-[#c8fa37] font-semibold">Release to add files</span>
          ) : (
            <>
              <span className="text-[#c8fa37] font-semibold group-hover:underline underline-offset-4">
                Browse files
              </span>{' '}
              <span className="text-zinc-300">or drag and drop</span>
            </>
          )}
        </p>

        <p className="text-xs text-zinc-400 mt-1.5">
          Any format
          <span className="mx-1.5 text-zinc-600" aria-hidden="true">·</span>
          Up to <span className="font-medium tabular-nums text-zinc-300">5 GB</span> per transfer
        </p>
      </button>
    </div>
  );
}
