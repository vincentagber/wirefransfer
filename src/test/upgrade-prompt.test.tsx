import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TransferCard from '@/components/TransferCard';
import { MAX_FREE_FILE_SIZE_BYTES } from '@/lib/file-utils';

vi.mock('@/lib/upload', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/upload')>();
  return {
    ...actual,
    readFileAsBase64WithProgress: vi.fn().mockResolvedValue('YQ=='),
  };
});

import { readFileAsBase64WithProgress } from '@/lib/upload';

afterEach(() => {
  vi.clearAllMocks();
});

function createFileWithSize(name: string, size: number): File {
  const file = new File(['content'], name, { type: 'application/octet-stream' });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('large-file upgrade prompt', () => {
  it('prompts before reading a file larger than 3 GB and does not add it', () => {
    render(<TransferCard />);
    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(fileInput).not.toBeNull();

    fireEvent.change(fileInput!, {
      target: { files: [createFileWithSize('large-video.mp4', MAX_FREE_FILE_SIZE_BYTES + 1)] },
    });

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('large-video.mp4')).toBeTruthy();
    expect(readFileAsBase64WithProgress).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('accepts a file exactly at the 3 GB limit', async () => {
    render(<TransferCard />);
    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(fileInput).not.toBeNull();

    fireEvent.change(fileInput!, {
      target: { files: [createFileWithSize('limit-sized-file.mp4', MAX_FREE_FILE_SIZE_BYTES)] },
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Transfer 1 file/ })).toBeTruthy();
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
