import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TransferCard from '@/components/TransferCard';
import { MAX_FREE_FILE_SIZE_BYTES } from '@/lib/file-utils';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function mockPlanStatus(plan: 'free' | 'pro' = 'free') {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ plan }),
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function createFileWithSize(name: string, size: number): File {
  const file = new File(['content'], name, { type: 'application/octet-stream' });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

describe('large-file upgrade prompt', () => {
  it('offers the plans page before adding a file larger than 3 GB', async () => {
    mockPlanStatus();
    render(<TransferCard />);
    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(fileInput).not.toBeNull();

    fireEvent.change(fileInput!, {
      target: { files: [createFileWithSize('large-video.mp4', MAX_FREE_FILE_SIZE_BYTES + 1)] },
    });

    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(screen.getByText('large-video.mp4')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'View plans' }).getAttribute('href')).toBe('/plans');

    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('button', { name: /Transfer 1 file/ })).toBeNull();
  });

  it('adds the pending file after the account plan becomes Pro', async () => {
    const fetchMock = mockPlanStatus('free');
    render(<TransferCard />);
    const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
    fireEvent.change(fileInput!, {
      target: { files: [createFileWithSize('large-video.mp4', MAX_FREE_FILE_SIZE_BYTES + 1)] },
    });

    await screen.findByRole('dialog');
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ plan: 'pro' }),
    });
    fireEvent.click(screen.getByRole('button', { name: 'I upgraded — continue' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getByRole('button', { name: /Transfer 1 file/ })).toBeTruthy();
    });
  });

  it('accepts a file exactly at the 3 GB limit', async () => {
    mockPlanStatus();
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
