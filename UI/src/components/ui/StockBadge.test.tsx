import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StockBadge from './StockBadge';

describe('StockBadge', () => {
  it('shows the stock count when in stock', () => {
    render(<StockBadge stock={5} />);
    expect(screen.getByText('5 en stock')).toBeInTheDocument();
  });

  it('shows "Agotado" when stock is 0', () => {
    render(<StockBadge stock={0} />);
    expect(screen.getByText('Agotado')).toBeInTheDocument();
  });

  it('shows the exact stock number', () => {
    render(<StockBadge stock={42} />);
    expect(screen.getByText('42 en stock')).toBeInTheDocument();
  });

  it('shows "Agotado" for negative stock', () => {
    render(<StockBadge stock={-1} />);
    expect(screen.getByText('Agotado')).toBeInTheDocument();
  });
});
