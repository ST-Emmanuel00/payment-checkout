import { describe, it, expect } from 'vitest';
import { formatCOP, BASE_FEE, DELIVERY_FEE, calculateTotal } from './formatCurrency';

describe('formatCOP', () => {
  it('includes the currency symbol', () => {
    expect(formatCOP(100_000)).toContain('$');
  });

  it('formats COP without decimal places', () => {
    const result = formatCOP(1_000);
    expect(result).not.toMatch(/[.,]\d{2}$/);
  });

  it('formats zero', () => {
    expect(formatCOP(0)).toContain('$');
  });

  it('formats a typical product price', () => {
    const result = formatCOP(100_000);
    expect(result).toMatch(/100/);
  });
});

describe('constants', () => {
  it('BASE_FEE is 3000 COP', () => {
    expect(BASE_FEE).toBe(3_000);
  });

  it('DELIVERY_FEE is 8000 COP', () => {
    expect(DELIVERY_FEE).toBe(8_000);
  });
});

describe('calculateTotal', () => {
  it('sums product price + BASE_FEE + DELIVERY_FEE', () => {
    expect(calculateTotal(100_000)).toBe(111_000);
  });

  it('returns 11000 when product price is 0', () => {
    expect(calculateTotal(0)).toBe(11_000);
  });

  it('handles large prices', () => {
    expect(calculateTotal(1_000_000)).toBe(1_011_000);
  });
});
