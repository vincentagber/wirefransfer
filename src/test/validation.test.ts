import { describe, it, expect } from 'vitest';
import { validateTransferFiles, getFileTypeInfo, MAX_TOTAL_SIZE_BYTES } from '@/lib/file-utils';

describe('validation and file utilities', () => {
  describe('validateTransferFiles', () => {
    it('rejects empty file lists', () => {
      const result = validateTransferFiles([]);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Please select at least one file to transfer.');
    });

    it('accepts valid files within 5GB limit', () => {
      const sampleFiles = [
        { name: 'document.pdf', size: 1024 * 1024 * 10 }, // 10MB
        { name: 'image.png', size: 1024 * 1024 * 5 }, // 5MB
      ];
      const result = validateTransferFiles(sampleFiles);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('rejects transfers exceeding 5GB limit', () => {
      const oversizedFiles = [
        { name: 'huge_video_1.mp4', size: 3 * 1024 * 1024 * 1024 }, // 3GB
        { name: 'huge_video_2.mp4', size: 2.5 * 1024 * 1024 * 1024 }, // 2.5GB (total 5.5GB > 5GB)
      ];
      const result = validateTransferFiles(oversizedFiles);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('exceeds the 5 GB limit');
    });

    it('allows Pro files up to 20 GB but not above the per-file limit', () => {
      expect(
        validateTransferFiles(
          [{ name: 'large-video.mp4', size: 20 * 1024 ** 3 }],
          'pro'
        ).valid
      ).toBe(true);

      const result = validateTransferFiles(
        [{ name: 'too-large-video.mp4', size: 20 * 1024 ** 3 + 1 }],
        'pro'
      );
      expect(result.valid).toBe(false);
      expect(result.error).toContain('20 GB require an upgrade');
    });

    it('rejects transfers with more than 100 files', () => {
      const tooManyFiles = Array.from({ length: 101 }, (_, i) => ({
        name: `file_${i}.txt`,
        size: 100,
      }));
      const result = validateTransferFiles(tooManyFiles);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Maximum of 100 files allowed');
    });
  });

  describe('getFileTypeInfo', () => {
    it('detects XLSX files correctly', () => {
      const info = getFileTypeInfo('Timesheet.xlsx');
      expect(info.badgeLabel).toBe('XLSX');
      expect(info.iconType).toBe('sheet');
    });

    it('detects PDF files correctly', () => {
      const info = getFileTypeInfo('report.pdf');
      expect(info.badgeLabel).toBe('PDF');
      expect(info.iconType).toBe('pdf');
    });

    it('detects DOCX files correctly', () => {
      const info = getFileTypeInfo('Business Plan.docx');
      expect(info.badgeLabel).toBe('DOCX');
      expect(info.iconType).toBe('doc');
    });

    it('detects SVG vector files correctly', () => {
      const info = getFileTypeInfo('5969020.svg');
      expect(info.badgeLabel).toBe('SVG');
      expect(info.iconType).toBe('vector');
    });

    it('detects ZIP archive files correctly', () => {
      const info = getFileTypeInfo('bundle.zip');
      expect(info.badgeLabel).toBe('ZIP');
      expect(info.iconType).toBe('archive');
    });
  });
});

