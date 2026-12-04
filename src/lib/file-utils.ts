import { TransferValidationResult } from './types';
import { PlanId, PLANS } from './plans';

export const MAX_TOTAL_SIZE_BYTES = PLANS.free.maxTransferSizeBytes;
export const MAX_FREE_FILE_SIZE_BYTES = PLANS.free.maxFileSizeBytes;
export const MAX_FILE_COUNT = PLANS.free.maxFileCount;

export interface FileTypeInfo {
  extension: string;
  badgeLabel: string;
  badgeBg: string;
  badgeTextColor: string;
  iconType: 'sheet' | 'pdf' | 'doc' | 'vector' | 'image' | 'archive' | 'audio' | 'video' | 'code' | 'default';
  iconColor: string;
}

/**
 * Get file type info and styling based on file extension and MIME type
 */
export function getFileTypeInfo(fileName: string, mimeType = ''): FileTypeInfo {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';

  // Spreadsheets
  if (['xlsx', 'xls', 'csv', 'tsv', 'numbers', 'ods'].includes(ext) || mimeType.includes('spreadsheet') || mimeType.includes('excel')) {
    return {
      extension: ext || 'xlsx',
      badgeLabel: ext.toUpperCase() || 'XLSX',
      badgeBg: 'bg-emerald-600',
      badgeTextColor: 'text-white',
      iconType: 'sheet',
      iconColor: 'text-emerald-400',
    };
  }

  // PDF
  if (ext === 'pdf' || mimeType.includes('pdf')) {
    return {
      extension: 'pdf',
      badgeLabel: 'PDF',
      badgeBg: 'bg-rose-600',
      badgeTextColor: 'text-white',
      iconType: 'pdf',
      iconColor: 'text-rose-400',
    };
  }

  // Documents
  if (['docx', 'doc', 'txt', 'rtf', 'pages', 'odt'].includes(ext) || mimeType.includes('word') || mimeType.includes('text')) {
    return {
      extension: ext || 'docx',
      badgeLabel: ext.toUpperCase() || 'DOCX',
      badgeBg: 'bg-blue-600',
      badgeTextColor: 'text-white',
      iconType: 'doc',
      iconColor: 'text-blue-400',
    };
  }

  // Vector / SVG
  if (ext === 'svg' || mimeType.includes('svg')) {
    return {
      extension: 'svg',
      badgeLabel: 'SVG',
      badgeBg: 'bg-neutral-600',
      badgeTextColor: 'text-neutral-200',
      iconType: 'vector',
      iconColor: 'text-neutral-300',
    };
  }

  // Images
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'tiff', 'heic'].includes(ext) || mimeType.startsWith('image/')) {
    return {
      extension: ext || 'img',
      badgeLabel: ext.toUpperCase() || 'IMG',
      badgeBg: 'bg-amber-600',
      badgeTextColor: 'text-white',
      iconType: 'image',
      iconColor: 'text-amber-400',
    };
  }

  // Archives
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext) || mimeType.includes('zip') || mimeType.includes('archive')) {
    return {
      extension: ext || 'zip',
      badgeLabel: ext.toUpperCase() || 'ZIP',
      badgeBg: 'bg-purple-600',
      badgeTextColor: 'text-white',
      iconType: 'archive',
      iconColor: 'text-purple-400',
    };
  }

  // Audio
  if (['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'].includes(ext) || mimeType.startsWith('audio/')) {
    return {
      extension: ext || 'audio',
      badgeLabel: ext.toUpperCase() || 'AUDIO',
      badgeBg: 'bg-violet-600',
      badgeTextColor: 'text-white',
      iconType: 'audio',
      iconColor: 'text-violet-400',
    };
  }

  // Video
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext) || mimeType.startsWith('video/')) {
    return {
      extension: ext || 'video',
      badgeLabel: ext.toUpperCase() || 'VIDEO',
      badgeBg: 'bg-pink-600',
      badgeTextColor: 'text-white',
      iconType: 'video',
      iconColor: 'text-pink-400',
    };
  }

  // Code / JSON / HTML
  if (['js', 'ts', 'jsx', 'tsx', 'json', 'html', 'css', 'py', 'go', 'rs', 'cpp', 'c', 'sql'].includes(ext)) {
    return {
      extension: ext,
      badgeLabel: ext.toUpperCase(),
      badgeBg: 'bg-cyan-600',
      badgeTextColor: 'text-white',
      iconType: 'code',
      iconColor: 'text-cyan-400',
    };
  }

  // Default fallback
  return {
    extension: ext || 'file',
    badgeLabel: (ext || 'FILE').slice(0, 4).toUpperCase(),
    badgeBg: 'bg-neutral-700',
    badgeTextColor: 'text-neutral-200',
    iconType: 'default',
    iconColor: 'text-neutral-400',
  };
}

/**
 * Validate files against size and count limits
 */
export function validateTransferFiles(
  files: Array<{ name: string; size: number }>,
  plan: PlanId = 'free'
): TransferValidationResult {
  if (!files || files.length === 0) {
    return { valid: false, error: 'Please select at least one file to transfer.' };
  }

  const limits = PLANS[plan];
  if (files.length > limits.maxFileCount) {
    return {
      valid: false,
      error: `Maximum of ${limits.maxFileCount} files allowed per transfer.`,
    };
  }

  const oversizedFile = files.find((file) => file.size > limits.maxFileSizeBytes);
  if (oversizedFile) {
    return {
      valid: false,
      error: `Files over ${(limits.maxFileSizeBytes / 1024 ** 3).toFixed(0)} GB require an upgrade.`,
    };
  }

  const totalSize = files.reduce((acc, f) => acc + (f.size || 0), 0);

  if (totalSize > limits.maxTransferSizeBytes) {
    return {
      valid: false,
      error: `Total transfer size (${(totalSize / 1024 ** 3).toFixed(2)} GB) exceeds the ${(
        limits.maxTransferSizeBytes /
        1024 ** 3
      ).toFixed(0)} GB limit.`,
    };
  }

  return { valid: true };
}

