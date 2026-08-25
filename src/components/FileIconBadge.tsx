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
  File as FileGeneric 
} from 'lucide-react';

interface FileIconBadgeProps {
  fileName: string;
  mimeType?: string;
  className?: string;
}

export default function FileIconBadge({ fileName, mimeType = '', className = '' }: FileIconBadgeProps) {
  const typeInfo = getFileTypeInfo(fileName, mimeType);

  const renderIcon = () => {
    const iconProps = { className: 'w-4 h-4 text-neutral-300' };

    switch (typeInfo.iconType) {
      case 'sheet':
        return <FileSpreadsheet {...iconProps} className="w-4 h-4 text-emerald-400" />;
      case 'pdf':
        return <FileText {...iconProps} className="w-4 h-4 text-rose-400" />;
      case 'doc':
        return <FileText {...iconProps} className="w-4 h-4 text-blue-400" />;
      case 'vector':
      case 'image':
        return <FileImage {...iconProps} className="w-4 h-4 text-neutral-300" />;
      case 'archive':
        return <FileArchive {...iconProps} className="w-4 h-4 text-purple-400" />;
      case 'audio':
        return <FileAudio {...iconProps} className="w-4 h-4 text-violet-400" />;
      case 'video':
        return <FileVideo {...iconProps} className="w-4 h-4 text-pink-400" />;
      case 'code':
        return <FileCode {...iconProps} className="w-4 h-4 text-cyan-400" />;
      default:
        return <FileGeneric {...iconProps} className="w-4 h-4 text-neutral-400" />;
    }
  };

  return (
    <div
      className={`relative w-10 h-10 rounded-xl bg-[#22242c] border border-white/10 flex flex-col items-center justify-center flex-shrink-0 shadow-sm group overflow-hidden ${className}`}
    >
      <div className="pt-0.5 pb-2">{renderIcon()}</div>

      {/* Extension badge pill at bottom */}
      <div
        className={`absolute bottom-0 inset-x-0 h-3.5 ${typeInfo.badgeBg} flex items-center justify-center`}
      >
        <span
          className={`text-[8px] font-bold tracking-tight uppercase leading-none ${typeInfo.badgeTextColor}`}
        >
          {typeInfo.badgeLabel}
        </span>
      </div>
    </div>
  );
}
