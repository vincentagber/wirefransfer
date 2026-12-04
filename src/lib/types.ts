export type ExpiryOption = '1-day' | '3-days' | '1-week' | '2-weeks' | '1-month';

export interface FileItemMeta {
  id: string;
  name: string;
  size: number;
  type: string;
  lastModified?: number;
  dataUrl?: string; // For client-side preview / storage
  bufferBase64?: string; // For server-side storage
}

export interface TransferSession {
  id: string;
  files: FileItemMeta[];
  totalSize: number;
  fileCount: number;
  expiresIn: ExpiryOption;
  expiresAt: string; // ISO string
  createdAt: string; // ISO string
  hasPassword: boolean;
  passwordHash?: string;
  downloadCount: number;
}

export interface TransferMetadataResponse {
  id: string;
  files: Array<{
    id: string;
    name: string;
    size: number;
    type: string;
  }>;
  totalSize: number;
  fileCount: number;
  expiresIn: string;
  expiresAt: string;
  createdAt: string;
  hasPassword: boolean;
  downloadCount: number;
  isExpired: boolean;
  downloadAllAvailable?: boolean;
}

export interface CreateTransferPayload {
  files: Array<{
    id?: string;
    name: string;
    size: number;
    type: string;
    contentBase64: string;
  }>;
  expiresIn: ExpiryOption;
  password?: string;
}

export interface TransferValidationResult {
  valid: boolean;
  error?: string;
}

