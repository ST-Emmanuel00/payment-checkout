import { describe, it, expect } from 'vitest';
import { isValidLuhn } from './luhn';

describe('isValidLuhn', () => {
  it('validates VISA test card 4111111111111111', () => {
    expect(isValidLuhn('4111111111111111')).toBe(true);
  });

  it('validates Mastercard test card 5500000000000004', () => {
    expect(isValidLuhn('5500000000000004')).toBe(true);
  });

  it('handles card number with spaces', () => {
    expect(isValidLuhn('4111 1111 1111 1111')).toBe(true);
  });

  it('returns false for invalid card number', () => {
    expect(isValidLuhn('4111111111111112')).toBe(false);
  });

  it('returns false for a well-known invalid number', () => {
    expect(isValidLuhn('1234567890123456')).toBe(false);
  });

  it('returns false for numbers shorter than 13 digits', () => {
    expect(isValidLuhn('411111111111')).toBe(false);
  });

  it('returns false for non-numeric strings', () => {
    expect(isValidLuhn('abcd1234abcd1234')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(isValidLuhn('')).toBe(false);
  });

  it('returns false for string with only spaces', () => {
    expect(isValidLuhn('    ')).toBe(false);
  });

  it('validates a 13-digit card (minimum valid length)', () => {
    // 4222222222222 is a valid 13-digit Luhn number
    expect(isValidLuhn('4222222222222')).toBe(true);
  });
});
