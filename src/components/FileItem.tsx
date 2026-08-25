import React from 'react';
import FileIconBadge from './FileIconBadge';
import { formatBytes, truncateFileName } from '@/lib/formatters';
import { X } from 'lucide-react';

interface FileItemProps {
  id: string;
  name: string;
  size: number;
  type: string;
  onRemove?: (id: string) => void;
  canRemove?: boolean;
}

export default function FileItem({
  id,
  name,
  size,
  type,
  onRemove,
  canRemove = true,
}: FileItemProps) {
  return (
    <div className="group relative flex items-center justify-between p-3 bg-[#18191f] hover:bg-[#1f2027] border border-[#262832] rounded-[18px] transition-all duration-150">
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <FileIconBadge fileName={name} mimeType={type} />
        <div className="flex flex-col min-w-0 flex-1">
          <span
            className="text-[13.5px] font-medium text-neutral-100 truncate select-none leading-tight"
            title={name}
          >
            {truncateFileName(name, 36)}
          </span>
          <span className="text-[12px] text-neutral-500 font-normal tracking-tight mt-1 select-none">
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
          className="w-7 h-7 flex items-center justify-center rounded-lg text-neutral-500 hover:text-neutral-300 transition-colors duration-150 flex-shrink-0"
        >
          <X className="w-4 h-4 stroke-[1.8]" />
        </button>
      )}
    </div>
  );
}
