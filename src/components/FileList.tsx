import React from 'react';
import { FileItemMeta } from '@/lib/types';
import FileItem from './FileItem';
import { Plus } from 'lucide-react';

interface FileListProps {
  files: FileItemMeta[];
  onRemoveFile: (id: string) => void;
  onAddMoreFiles?: () => void;
  disabled?: boolean;
}

export default function FileList({
  files,
  onRemoveFile,
  onAddMoreFiles,
  disabled = false,
}: FileListProps) {
  if (files.length === 0) return null;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Scrollable file items list */}
      <div
        className="max-h-[280px] overflow-y-auto pr-1 flex flex-col gap-2 custom-scrollbar"
        aria-label="Selected files"
      >
        {files.map((file) => (
          <FileItem
            key={file.id}
            id={file.id}
            name={file.name}
            size={file.size}
            type={file.type}
            onRemove={onRemoveFile}
            canRemove={!disabled}
          />
        ))}
      </div>

      {/* Add more files button */}
      {onAddMoreFiles && (
        <button
          type="button"
          disabled={disabled}
          onClick={onAddMoreFiles}
          className="h-10 flex items-center justify-center gap-1.5 px-3 text-xs font-medium text-zinc-300 hover:text-white border border-dashed border-white/[0.14] hover:border-white/[0.28] rounded-xl hover:bg-white/[0.03] active:scale-[0.99] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70 whitespace-nowrap disabled:opacity-40 disabled:pointer-events-none"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>Add more files or drop here</span>
        </button>
      )}
    </div>
  );
}
