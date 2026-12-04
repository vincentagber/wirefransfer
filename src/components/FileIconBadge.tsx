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
    tint: 'bg-[#d5d9db] border-[#d5d9db]/80',
    strip: 'bg-[#0073b9] text-white',
    icon: 'text-[#0073b9]',
  },
  pdf: {
    tint: 'bg-[#e1d7ca] border-[#d5d9db]/80',
    strip: 'bg-[#0073b9] text-white',
    icon: 'text-[#0073b9]',
  },
  doc: {
    tint: 'bg-[#d5d9db] border-[#d5d9db]/80',
    strip: 'bg-[#0073b9] text-white',
    icon: 'text-[#0073b9]',
  },
  vector: {
    tint: 'bg-[#d5d9db] border-[#d5d9db]',
    strip: 'bg-[#002342] text-white',
    icon: 'text-[#002342]',
  },
  image: {
    tint: 'bg-[#d9cdbf] border-[#d9cdbf]/80',
    strip: 'bg-[#0073b9] text-white',
    icon: 'text-[#0073b9]',
  },
  archive: {
    tint: 'bg-[#e1d7ca] border-[#d9cdbf]/80',
    strip: 'bg-[#0073b9] text-white',
    icon: 'text-[#0073b9]',
  },
  audio: {
    tint: 'bg-[#d9cdbf] border-[#d9cdbf]/80',
    strip: 'bg-[#002342] text-white',
    icon: 'text-[#002342]',
  },
  video: {
    tint: 'bg-[#e1d7ca] border-[#d9cdbf]/80',
    strip: 'bg-[#0073b9] text-white',
    icon: 'text-[#0073b9]',
  },
  code: {
    tint: 'bg-[#d5d9db] border-[#d5d9db]/80',
    strip: 'bg-[#0073b9] text-white',
    icon: 'text-[#0073b9]',
  },
  default: {
    tint: 'bg-[#d5d9db] border-[#d5d9db]',
    strip: 'bg-[#002342] text-white',
    icon: 'text-[#002342]',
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
