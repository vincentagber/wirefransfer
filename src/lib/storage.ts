import { TransferSession, TransferMetadataResponse, CreateTransferPayload, ExpiryOption } from './types';
import { calculateExpiryDate, formatExpiryLabel } from './formatters';
import { hashPassword, verifyPassword } from './crypto';

// In-memory global store (persists across requests during runtime)
declare global {
  // eslint-disable-next-line no-var
  var __wireTransferStore: Map<string, TransferSession> | undefined;
}

if (!global.__wireTransferStore) {
  global.__wireTransferStore = new Map<string, TransferSession>();
}

const store = global.__wireTransferStore;

/**
 * Generate short URL-safe transfer ID (e.g., wt_7a9f2c3d)
 */
export function generateTransferId(): string {
  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  let result = 'wt_';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Create a new transfer session
 */
export async function createTransfer(payload: CreateTransferPayload): Promise<TransferSession> {
  cleanupExpiredTransfers();

  const id = generateTransferId();
  const now = new Date();
  const expiryDate = calculateExpiryDate(payload.expiresIn, now);

  let passwordHash: string | undefined;
  if (payload.password && payload.password.trim().length > 0) {
    passwordHash = await hashPassword(payload.password.trim());
  }

  const filesWithIds = payload.files.map((file, idx) => ({
    id: file.id || `file_${idx + 1}_${Math.random().toString(36).substring(2, 7)}`,
    name: file.name,
    size: file.size,
    type: file.type || 'application/octet-stream',
    bufferBase64: file.contentBase64,
  }));

  const totalSize = filesWithIds.reduce((sum, f) => sum + f.size, 0);

  const transfer: TransferSession = {
    id,
    files: filesWithIds,
    totalSize,
    fileCount: filesWithIds.length,
    expiresIn: payload.expiresIn,
    expiresAt: expiryDate.toISOString(),
    createdAt: now.toISOString(),
    hasPassword: !!passwordHash,
    passwordHash,
    downloadCount: 0,
  };

  store.set(id, transfer);
  return transfer;
}

/**
 * Retrieve transfer metadata (omitting raw file buffers & password hashes)
 */
export function getTransferMetadata(id: string): TransferMetadataResponse | null {
  cleanupExpiredTransfers();

  const transfer = store.get(id);
  if (!transfer) return null;

  const now = new Date();
  const expiresAt = new Date(transfer.expiresAt);
  const isExpired = now.getTime() > expiresAt.getTime();

  return {
    id: transfer.id,
    files: transfer.files.map(f => ({
      id: f.id,
      name: f.name,
      size: f.size,
      type: f.type,
    })),
    totalSize: transfer.totalSize,
    fileCount: transfer.fileCount,
    expiresIn: formatExpiryLabel(transfer.expiresIn),
    expiresAt: transfer.expiresAt,
    createdAt: transfer.createdAt,
    hasPassword: transfer.hasPassword,
    downloadCount: transfer.downloadCount,
    isExpired,
    downloadAllAvailable: true,
  };
}

/**
 * Verify transfer password if set
 */
export async function checkTransferPassword(id: string, passwordAttempt?: string): Promise<{ valid: boolean; error?: string }> {
  const transfer = store.get(id);
  if (!transfer) {
    return { valid: false, error: 'Transfer not found or has expired.' };
  }

  if (!transfer.hasPassword || !transfer.passwordHash) {
    return { valid: true };
  }

  if (!passwordAttempt) {
    return { valid: false, error: 'Password required to unlock this transfer.' };
  }

  const isValid = await verifyPassword(passwordAttempt, transfer.passwordHash);
  if (!isValid) {
    return { valid: false, error: 'Incorrect password. Please try again.' };
  }

  return { valid: true };
}

/**
 * Retrieve a specific file buffer by file ID
 */
export function getTransferFile(id: string, fileId: string): { file: { name: string; type: string; size: number; buffer: Buffer } } | null {
  cleanupExpiredTransfers();

  const transfer = store.get(id);
  if (!transfer) return null;

  const file = transfer.files.find(f => f.id === fileId);
  if (!file || !file.bufferBase64) return null;

  const buffer = Buffer.from(file.bufferBase64, 'base64');
  transfer.downloadCount += 1;

  return {
    file: {
      name: file.name,
      type: file.type,
      size: file.size,
      buffer,
    },
  };
}

/**
 * Retrieve all files for ZIP creation
 */
export function getAllTransferFiles(id: string): Array<{ name: string; buffer: Buffer }> | null {
  cleanupExpiredTransfers();

  const transfer = store.get(id);
  if (!transfer) return null;

  transfer.downloadCount += 1;

  return transfer.files.map(f => ({
    name: f.name,
    buffer: Buffer.from(f.bufferBase64 || '', 'base64'),
  }));
}

/**
 * Clean up expired transfers to free memory
 */
export function cleanupExpiredTransfers(): number {
  const now = new Date().getTime();
  let deletedCount = 0;

  store.forEach((transfer, id) => {
    const expiresAt = new Date(transfer.expiresAt).getTime();
    if (now > expiresAt) {
      store.delete(id);
      deletedCount++;
    }
  });

  return deletedCount;
}

/**
 * Helper to seed initial sample demo transfer if needed
 */
export function seedSampleDemo(): string {
  const demoId = 'demo-transfer';
  if (!store.has(demoId)) {
    const sampleFiles = [
      {
        id: 'file_1',
        name: 'Timesheet_Export_Yusuf_Odukoya_2026-08-20_2.xlsx',
        size: 19660,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        bufferBase64: Buffer.from('Demo Spreadsheet Content').toString('base64'),
      },
      {
        id: 'file_2',
        name: 'Timesheet_Export_Yusuf_Odukoya_2026-08-20_2.pdf',
        size: 16691,
        type: 'application/pdf',
        bufferBase64: Buffer.from('Demo PDF Content').toString('base64'),
      },
      {
        id: 'file_3',
        name: 'Business Plan- 100 Crosses Travel.docx',
        size: 57344,
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        bufferBase64: Buffer.from('Demo Word Document Content').toString('base64'),
      },
      {
        id: 'file_4',
        name: '5969020.svg',
        size: 572,
        type: 'image/svg+xml',
        bufferBase64: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>').toString('base64'),
      },
    ];

    const totalSize = sampleFiles.reduce((acc, f) => acc + f.size, 0);
    const now = new Date();
    const expiry = calculateExpiryDate('1-week', now);

    store.set(demoId, {
      id: demoId,
      files: sampleFiles,
      totalSize,
      fileCount: sampleFiles.length,
      expiresIn: '1-week',
      expiresAt: expiry.toISOString(),
      createdAt: now.toISOString(),
      hasPassword: false,
      downloadCount: 0,
    });
  }
  return demoId;
}

