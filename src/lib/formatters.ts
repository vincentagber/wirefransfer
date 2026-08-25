import { ExpiryOption } from './types';

/**
 * Format bytes into human-readable string (B, KB, MB, GB).
 * Example: 572 -> "572 B", 19660 -> "19.2 KB", 107059 -> "104.5 KB", 5368709120 -> "5.0 GB"
 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  if (isNaN(bytes) || bytes < 0) return '0 B';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const safeIndex = Math.min(i, sizes.length - 1);

  if (safeIndex === 0) {
    return `${bytes} B`;
  }

  const value = bytes / Math.pow(k, safeIndex);
  return `${parseFloat(value.toFixed(dm))} ${sizes[safeIndex]}`;
}

/**
 * Get human-friendly label for ExpiryOption
 */
export function formatExpiryLabel(option: ExpiryOption): string {
  switch (option) {
    case '1-day':
      return '1 Day';
    case '3-days':
      return '3 Days';
    case '1-week':
      return '1 Week';
    case '2-weeks':
      return '2 Weeks';
    case '1-month':
      return '1 Month';
    default:
      return '1 Week';
  }
}

/**
 * Calculate expiration Date based on ExpiryOption
 */
export function calculateExpiryDate(option: ExpiryOption, baseDate: Date = new Date()): Date {
  const expiry = new Date(baseDate.getTime());
  switch (option) {
    case '1-day':
      expiry.setDate(expiry.getDate() + 1);
      break;
    case '3-days':
      expiry.setDate(expiry.getDate() + 3);
      break;
    case '1-week':
      expiry.setDate(expiry.getDate() + 7);
      break;
    case '2-weeks':
      expiry.setDate(expiry.getDate() + 14);
      break;
    case '1-month':
      expiry.setDate(expiry.getDate() + 30);
      break;
    default:
      expiry.setDate(expiry.getDate() + 7);
  }
  return expiry;
}

/**
 * Format remaining time until expiration (e.g. "Expires in 6 days", "Expires in 4 hours", "Expired")
 */
export function formatTimeRemaining(expiresAt: string | Date): { label: string; isExpired: boolean } {
  const target = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();

  if (diffMs <= 0 || isNaN(target.getTime())) {
    return { label: 'Expired', isExpired: true };
  }

  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 1) {
    return { label: `Expires in ${diffDays} days`, isExpired: false };
  } else if (diffDays === 1) {
    return { label: 'Expires in 1 day', isExpired: false };
  } else if (diffHours > 1) {
    return { label: `Expires in ${diffHours} hours`, isExpired: false };
  } else if (diffHours === 1) {
    return { label: 'Expires in 1 hour', isExpired: false };
  } else if (diffMins > 1) {
    return { label: `Expires in ${diffMins} minutes`, isExpired: false };
  } else {
    return { label: 'Expires soon', isExpired: false };
  }
}

/**
 * Truncate filename keeping extension intact if possible
 */
export function truncateFileName(fileName: string, maxLength = 34): string {
  if (!fileName || fileName.length <= maxLength) return fileName;

  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex === -1 || dotIndex < fileName.length - 8) {
    return `${fileName.slice(0, maxLength - 3)}...`;
  }

  const ext = fileName.slice(dotIndex);
  const base = fileName.slice(0, dotIndex);
  const availableLength = maxLength - ext.length - 3;

  if (availableLength <= 4) {
    return `${fileName.slice(0, maxLength - 3)}...`;
  }

  return `${base.slice(0, availableLength)}...${ext}`;
}

