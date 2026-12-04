import React from 'react';
import { getFileTypeInfo } from '@/lib/file-utils';
import {
  FileSpreadsheet,
  FileText,
  FileCode,
  FileArchive,
  FileAudio,
  FileVideo,
  FileImage,
  File as FileGeneric,
} from 'lucide-react';

interface FileIconBadgeProps {
  fileName: string;
  mimeType?: string;
  className?: string;
}

const ACCENT_MAP: Record<string, { tint: string; strip: string; icon: string }> = {
  sheet: {
    tint: 'bg-emerald-50 border-emerald-200/80',
    strip: 'bg-emerald-600 text-white',
    icon: 'text-emerald-600',
  },
  pdf: {
    tint: 'bg-rose-50 border-rose-200/80',
    strip: 'bg-rose-600 text-white',
    icon: 'text-rose-600',
  },
  doc: {
    tint: 'bg-sky-50 border-sky-200/80',
    strip: 'bg-sky-600 text-white',
    icon: 'text-sky-600',
  },
  vector: {
    tint: 'bg-zinc-100 border-zinc-200',
    strip: 'bg-zinc-600 text-white',
    icon: 'text-zinc-600',
  },
  image: {
    tint: 'bg-amber-50 border-amber-200/80',
    strip: 'bg-amber-600 text-white',
    icon: 'text-amber-600',
  },
  archive: {
    tint: 'bg-violet-50 border-violet-200/80',
    strip: 'bg-violet-600 text-white',
    icon: 'text-violet-600',
  },
  audio: {
    tint: 'bg-indigo-50 border-indigo-200/80',
    strip: 'bg-indigo-600 text-white',
    icon: 'text-indigo-600',
  },
  video: {
    tint: 'bg-pink-50 border-pink-200/80',
    strip: 'bg-pink-600 text-white',
    icon: 'text-pink-600',
  },
  code: {
    tint: 'bg-cyan-50 border-cyan-200/80',
    strip: 'bg-cyan-600 text-white',
    icon: 'text-cyan-600',
  },
  default: {
    tint: 'bg-zinc-100 border-zinc-200',
    strip: 'bg-zinc-700 text-white',
    icon: 'text-zinc-600',
  },
};

export default function FileIconBadge({
  fileName,
  mimeType = '',
  className = '',
}: FileIconBadgeProps) {
  const typeInfo = getFileTypeInfo(fileName, mimeType);
  const palette = ACCENT_MAP[typeInfo.iconType] || ACCENT_MAP.default;

  const renderIcon = () => {
    const iconClass = `w-[15px] h-[15px] stroke-[1.9] ${palette.icon}`;
    switch (typeInfo.iconType) {
      case 'sheet':
        return <FileSpreadsheet className={iconClass} />;
      case 'pdf':
      case 'doc':
        return <FileText className={iconClass} />;
      case 'vector':
      case 'image':
        return <FileImage className={iconClass} />;
      case 'archive':
        return <FileArchive className={iconClass} />;
      case 'audio':
        return <FileAudio className={iconClass} />;
      case 'video':
        return <FileVideo className={iconClass} />;
      case 'code':
        return <FileCode className={iconClass} />;
      default:
        return <FileGeneric className={iconClass} />;
    }
  };

  return (
    <div
      aria-hidden="true"
      className={`relative w-10 h-10 rounded-[11px] border flex flex-col items-center justify-between flex-shrink-0 overflow-hidden ${palette.tint} ${className}`}
    >
      <div className="flex-1 flex items-center justify-center pt-0.5">
        {renderIcon()}
      </div>
      <div
        className={`w-full h-[14px] flex items-center justify-center ${palette.strip}`}
      >
        <span className="font-mono text-[8.5px] font-semibold tracking-wider leading-none uppercase">
          {typeInfo.badgeLabel.slice(0, 4)}
        </span>
      </div>
    </div>
  );
}
