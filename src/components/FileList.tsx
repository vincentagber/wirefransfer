import React from 'react';
import { FileItemMeta } from '@/lib/types';
import FileItem from './FileItem';
import { Plus } from 'lucide-react';

interface FileListProps {
  files: FileItemMeta[];
  onRemoveFile: (id: string) => void;
  onAddMoreFiles?: () => void;
}

export default function FileList({
  files,
  onRemoveFile,
  onAddMoreFiles,
}: FileListProps) {
  if (files.length === 0) return null;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Scrollable file items list */}
      <div className="max-h-[290px] overflow-y-auto pr-1.5 flex flex-col gap-2.5 custom-scrollbar">
        {files.map((file) => (
          <FileItem
            key={file.id}
            id={file.id}
            name={file.name}
            size={file.size}
            type={file.type}
            onRemove={onRemoveFile}
          />
        ))}
      </div>

      {/* Add more files action */}
      {onAddMoreFiles && (
        <button
          type="button"
          onClick={onAddMoreFiles}
          className="mt-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-neutral-400 hover:text-neutral-200 border border-dashed border-[#292b35] hover:border-neutral-500 rounded-xl hover:bg-white/[0.02] transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add more files</span>
        </button>
      )}
    </div>
  );
}
