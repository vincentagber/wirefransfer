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
    tint: 'bg-emerald-500/[0.08] border-emerald-500/20',
    strip: 'bg-emerald-600/90 text-white',
    icon: 'text-emerald-400',
  },
  pdf: {
    tint: 'bg-rose-500/[0.08] border-rose-500/20',
    strip: 'bg-rose-600/90 text-white',
    icon: 'text-rose-400',
  },
  doc: {
    tint: 'bg-sky-500/[0.08] border-sky-500/20',
    strip: 'bg-sky-600/90 text-white',
    icon: 'text-sky-400',
  },
  vector: {
    tint: 'bg-zinc-500/[0.1] border-white/[0.12]',
    strip: 'bg-zinc-600 text-zinc-100',
    icon: 'text-zinc-300',
  },
  image: {
    tint: 'bg-amber-500/[0.08] border-amber-500/20',
    strip: 'bg-amber-600/90 text-white',
    icon: 'text-amber-400',
  },
  archive: {
    tint: 'bg-violet-500/[0.08] border-violet-500/20',
    strip: 'bg-violet-600/90 text-white',
    icon: 'text-violet-400',
  },
  audio: {
    tint: 'bg-indigo-500/[0.08] border-indigo-500/20',
    strip: 'bg-indigo-600/90 text-white',
    icon: 'text-indigo-400',
  },
  video: {
    tint: 'bg-pink-500/[0.08] border-pink-500/20',
    strip: 'bg-pink-600/90 text-white',
    icon: 'text-pink-400',
  },
  code: {
    tint: 'bg-cyan-500/[0.08] border-cyan-500/20',
    strip: 'bg-cyan-600/90 text-white',
    icon: 'text-cyan-400',
  },
  default: {
    tint: 'bg-white/[0.04] border-white/[0.1]',
    strip: 'bg-zinc-700 text-zinc-200',
    icon: 'text-zinc-400',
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
