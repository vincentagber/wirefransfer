import { describe, it, expect } from 'vitest';
import { 
  createTransfer, 
  getTransferMetadata, 
  checkTransferPassword, 
  getTransferFile, 
  getAllTransferFiles 
} from '@/lib/storage';

describe('storage engine', () => {
  it('creates and retrieves a public transfer session', async () => {
    const transfer = await createTransfer({
      files: [
        {
          name: 'test-document.txt',
          size: 24,
          type: 'text/plain',
          contentBase64: Buffer.from('Hello WireTransfer World').toString('base64'),
        },
      ],
      expiresIn: '1-week',
    });

    expect(transfer.id).toBeDefined();
    expect(transfer.files.length).toBe(1);
    expect(transfer.hasPassword).toBe(false);

    const meta = getTransferMetadata(transfer.id);
    expect(meta).not.toBeNull();
    expect(meta?.fileCount).toBe(1);
    expect(meta?.totalSize).toBe(24);
    expect(meta?.expiresIn).toBe('1 Week');
    expect(meta?.isExpired).toBe(false);
  });

  it('creates and verifies password-protected transfers', async () => {
    const transfer = await createTransfer({
      files: [
        {
          name: 'confidential.pdf',
          size: 100,
          type: 'application/pdf',
          contentBase64: Buffer.from('PDF Content').toString('base64'),
        },
      ],
      expiresIn: '3-days',
      password: 'proPassword42',
    });

    expect(transfer.hasPassword).toBe(true);

    const wrongCheck = await checkTransferPassword(transfer.id, 'wrongPass');
    expect(wrongCheck.valid).toBe(false);

    const rightCheck = await checkTransferPassword(transfer.id, 'proPassword42');
    expect(rightCheck.valid).toBe(true);
  });

  it('retrieves individual file data and streams all files', async () => {
    const transfer = await createTransfer({
      files: [
        {
          id: 'f1',
          name: 'file1.txt',
          size: 5,
          type: 'text/plain',
          contentBase64: Buffer.from('hello').toString('base64'),
        },
        {
          id: 'f2',
          name: 'file2.txt',
          size: 5,
          type: 'text/plain',
          contentBase64: Buffer.from('world').toString('base64'),
        },
      ],
      expiresIn: '1-day',
    });

    const file1 = getTransferFile(transfer.id, 'f1');
    expect(file1).not.toBeNull();
    expect(file1?.file.name).toBe('file1.txt');
    expect(file1?.file.buffer.toString('utf-8')).toBe('hello');

    const allFiles = getAllTransferFiles(transfer.id);
    expect(allFiles).not.toBeNull();
    expect(allFiles?.length).toBe(2);
    expect(allFiles?.[0].name).toBe('file1.txt');
    expect(allFiles?.[1].name).toBe('file2.txt');
  });

  it('returns null for non-existent transfers', () => {
    const meta = getTransferMetadata('non-existent-transfer-id');
    expect(meta).toBeNull();
  });
});

