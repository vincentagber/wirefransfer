import React from 'react';
import FileIconBadge from './FileIconBadge';
import { formatBytes } from '@/lib/formatters';
import { X } from 'lucide-react';

interface FileItemProps {
  id: string;
  name: string;
  size: number;
  type: string;
  onRemove?: (id: string) => void;
  canRemove?: boolean;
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

export default function FileItem({
  id,
  name,
  size,
  type,
  onRemove,
  canRemove = true,
}: FileItemProps) {
  const { base, ext } = splitFileName(name);

  return (
    <div className="group flex items-center justify-between gap-3 px-3 py-2.5 bg-[#d5d9db] hover:bg-white border border-[#d5d9db] hover:border-[#d5d9db] rounded-2xl transition-colors duration-150">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <FileIconBadge fileName={name} mimeType={type} />
        <div className="flex flex-col min-w-0 flex-1">
          <div
            className="flex items-baseline min-w-0 text-[13.5px] font-medium text-[#002342] leading-snug"
            title={name}
          >
            <span className="truncate">{base}</span>
            {ext && <span className="shrink-0">{ext}</span>}
          </div>
          <span className="font-mono tabular-nums text-[11.5px] text-[#002342] mt-0.5 leading-tight">
            {formatBytes(size)}
          </span>
        </div>
      </div>

      {canRemove && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(id);
          }}
          aria-label={`Remove ${name}`}
          className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-[#002342] hover:text-[#0073b9] hover:bg-[#e1d7ca] active:scale-95 transition-all duration-150 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0073b9]/60"
        >
          <X className="w-4 h-4 stroke-[2]" />
        </button>
      )}
    </div>
  );
}
