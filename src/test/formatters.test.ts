import { describe, it, expect } from 'vitest';
import { 
  formatBytes, 
  formatExpiryLabel, 
  calculateExpiryDate, 
  formatTimeRemaining, 
  truncateFileName 
} from '@/lib/formatters';

describe('formatters', () => {
  describe('formatBytes', () => {
    it('correctly formats bytes', () => {
      expect(formatBytes(0)).toBe('0 B');
      expect(formatBytes(572)).toBe('572 B');
      expect(formatBytes(1024)).toBe('1 KB');
      expect(formatBytes(19660)).toBe('19.2 KB');
      expect(formatBytes(57344)).toBe('56 KB');
      expect(formatBytes(107059)).toBe('104.5 KB');
      expect(formatBytes(1048576)).toBe('1 MB');
      expect(formatBytes(5368709120)).toBe('5 GB');
    });

    it('handles negative or invalid values gracefully', () => {
      expect(formatBytes(-100)).toBe('0 B');
      expect(formatBytes(NaN)).toBe('0 B');
    });
  });

  describe('formatExpiryLabel', () => {
    it('returns human friendly labels for each option', () => {
      expect(formatExpiryLabel('1-day')).toBe('1 Day');
      expect(formatExpiryLabel('3-days')).toBe('3 Days');
      expect(formatExpiryLabel('1-week')).toBe('1 Week');
      expect(formatExpiryLabel('2-weeks')).toBe('2 Weeks');
      expect(formatExpiryLabel('1-month')).toBe('1 Month');
    });
  });

  describe('calculateExpiryDate', () => {
    it('calculates the correct expiration timestamp', () => {
      const base = new Date('2026-08-20T12:00:00Z');
      
      const day1 = calculateExpiryDate('1-day', base);
      expect(day1.toISOString()).toBe('2026-08-21T12:00:00.000Z');

      const days3 = calculateExpiryDate('3-days', base);
      expect(days3.toISOString()).toBe('2026-08-23T12:00:00.000Z');

      const week1 = calculateExpiryDate('1-week', base);
      expect(week1.toISOString()).toBe('2026-08-27T12:00:00.000Z');

      const weeks2 = calculateExpiryDate('2-weeks', base);
      expect(weeks2.toISOString()).toBe('2026-09-03T12:00:00.000Z');
    });
  });

  describe('truncateFileName', () => {
    it('does not truncate short filenames', () => {
      expect(truncateFileName('5969020.svg', 30)).toBe('5969020.svg');
    });

    it('truncates long filenames preserving extension', () => {
      const longName = 'Timesheet_Export_Yusuf_Odukoya_2026-08-20_20-14-12.xlsx';
      const truncated = truncateFileName(longName, 35);
      expect(truncated.length).toBeLessThanOrEqual(35);
      expect(truncated.endsWith('.xlsx')).toBe(true);
      expect(truncated.includes('...')).toBe(true);
    });
  });

  describe('formatTimeRemaining', () => {
    it('returns expired for past dates', () => {
      const pastDate = new Date(Date.now() - 10000);
      const result = formatTimeRemaining(pastDate);
      expect(result.isExpired).toBe(true);
      expect(result.label).toBe('Expired');
    });

    it('returns days remaining for future dates', () => {
      const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
      const result = formatTimeRemaining(futureDate);
      expect(result.isExpired).toBe(false);
      expect(result.label).toContain('days');
    });
  });
});

