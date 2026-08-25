'use client';

import React, { useRef, useState } from 'react';
import { Upload, Plus, FileUp, Sparkles, FolderUp } from 'lucide-react';

interface FileDropzoneProps {
  onFilesSelected: (files: FileList | File[]) => void;
  isCompact?: boolean;
}

export default function FileDropzone({ onFilesSelected }: FileDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`group relative flex flex-col items-center justify-center py-11 px-6 rounded-[22px] border transition-all duration-300 cursor-pointer overflow-hidden select-none ${
        isDragOver
          ? 'border-[#c5fb36] bg-[#c5fb36]/[0.08] scale-[0.99] shadow-[0_0_40px_rgba(197,251,54,0.25)]'
          : 'border-white/[0.09] hover:border-white/20 bg-gradient-to-b from-[#181920]/90 to-[#14151b]/90 hover:from-[#1c1d26] hover:to-[#171821]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={handleInputChange}
        className="hidden"
      />

      {/* Subtle Background Radial Glow on Hover */}
      <div className="absolute inset-0 bg-radial-glow opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      {/* Upload Icon Disc */}
      <div className="relative mb-4">
        {/* Animated outer ring on dragover */}
        <div
          className={`absolute -inset-2 rounded-full border border-[#c5fb36]/40 transition-all duration-300 ${
            isDragOver ? 'scale-110 opacity-100 animate-pulse' : 'scale-90 opacity-0 group-hover:opacity-40 group-hover:scale-105'
          }`}
        />
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-[#252732] to-[#1c1e27] border border-white/10 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105 group-hover:border-[#c5fb36]/50">
          <Upload className="w-6 h-6 text-[#c5fb36] transition-transform duration-300 group-hover:-translate-y-0.5" />
        </div>
      </div>

      {/* Title & Instructions */}
      <div className="text-center space-y-1 z-10">
        <p className="text-[14.5px] font-medium text-neutral-200 group-hover:text-white transition-colors">
          <span className="text-[#c5fb36] font-semibold hover:underline underline-offset-4">Click to upload</span> or drag and drop
        </p>
        <p className="text-[12px] text-neutral-400 font-normal">
          Any file type up to 5GB • Fast, direct & secure
        </p>
      </div>
    </div>
  );
}
