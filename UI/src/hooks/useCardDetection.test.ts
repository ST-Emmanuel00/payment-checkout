import { describe, it, expect } from 'vitest';
import { detectCardBrand, formatCardNumber, formatExpiry } from './useCardDetection';

describe('detectCardBrand', () => {
  it('returns VISA for cards starting with 4', () => {
    expect(detectCardBrand('4111111111111111')).toBe('VISA');
  });

  it('returns MASTERCARD for cards starting with 51–55', () => {
    expect(detectCardBrand('5100000000000000')).toBe('MASTERCARD');
    expect(detectCardBrand('5200000000000000')).toBe('MASTERCARD');
    expect(detectCardBrand('5500000000000004')).toBe('MASTERCARD');
  });

  it('returns null for cards starting with 56+ (not Mastercard range)', () => {
    expect(detectCardBrand('5600000000000000')).toBeNull();
  });

  it('returns null for Amex (starts with 3)', () => {
    expect(detectCardBrand('378282246310005')).toBeNull();
  });

  it('returns null for Discover (starts with 6)', () => {
    expect(detectCardBrand('6011111111111117')).toBeNull();
  });

  it('handles card numbers with spaces', () => {
    expect(detectCardBrand('4111 1111 1111 1111')).toBe('VISA');
    expect(detectCardBrand('5500 0000 0000 0004')).toBe('MASTERCARD');
  });

  it('returns null for empty string', () => {
    expect(detectCardBrand('')).toBeNull();
  });
});

describe('formatCardNumber', () => {
  it('adds a space every 4 digits', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
  });

  it('strips non-digit characters before formatting', () => {
    expect(formatCardNumber('4111-1111-1111-1111')).toBe('4111 1111 1111 1111');
  });

  it('limits output to 16 digits (19 chars with spaces)', () => {
    const result = formatCardNumber('41111111111111119999');
    expect(result.replace(/\s/g, '').length).toBeLessThanOrEqual(16);
  });

  it('formats partial numbers without trailing space', () => {
    expect(formatCardNumber('4111')).toBe('4111');
    expect(formatCardNumber('41111111')).toBe('4111 1111');
  });

  it('returns empty string for empty input', () => {
    expect(formatCardNumber('')).toBe('');
  });
});

describe('formatExpiry', () => {
  it('inserts slash after 2 digits', () => {
    expect(formatExpiry('1229')).toBe('12/29');
  });

  it('handles partial input of 2 digits (no slash yet)', () => {
    expect(formatExpiry('12')).toBe('12');
  });

  it('handles partial input of 3 digits (slash added)', () => {
    expect(formatExpiry('122')).toBe('12/2');
  });

  it('preserves already-formatted input', () => {
    expect(formatExpiry('12/29')).toBe('12/29');
  });

  it('limits to 4 significant digits', () => {
    expect(formatExpiry('12299999')).toBe('12/29');
  });

  it('returns empty string for empty input', () => {
    expect(formatExpiry('')).toBe('');
  });
});
