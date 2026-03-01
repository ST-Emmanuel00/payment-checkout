import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, act } from '@testing-library/react';
import { renderWithStore } from '../../test/renderWithStore';
import Step5Redirect from './Step5Redirect';
import { productService } from '../../services/api.service';

vi.mock('../../services/api.service', () => ({
  productService: {
    getAll: vi.fn(),
    getById: vi.fn(),
  },
  checkoutService: {
    createCustomer: vi.fn(),
    createTransaction: vi.fn(),
    processPayment: vi.fn(),
    getTransaction: vi.fn(),
    getDelivery: vi.fn(),
  },
}));

describe('Step5Redirect', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    vi.mocked(productService.getAll).mockResolvedValue({ data: { data: [] } });
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the redirect message', () => {
    renderWithStore(<Step5Redirect />, {
      checkout: {
        step: 5,
        transactionId: 'tx-1',
        transactionResult: 'APPROVED',
      },
    });
    expect(screen.getByText('Redirigiendo…')).toBeInTheDocument();
  });

  it('shows initial countdown of 2', () => {
    renderWithStore(<Step5Redirect />, {});
    expect(screen.getAllByText('2').length).toBeGreaterThan(0);
  });

  it('shows countdown decreasing to 1 after 1 second', () => {
    renderWithStore(<Step5Redirect />, {});
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getAllByText('1').length).toBeGreaterThan(0);
  });

  it('clears localStorage and resets checkout after 2 seconds', () => {
    localStorage.setItem('checkout', JSON.stringify({ step: 5 }));

    const { store } = renderWithStore(<Step5Redirect />, {
      checkout: { step: 5, transactionId: 'tx-1', customerId: 'cust-1' },
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(localStorage.getItem('checkout')).toBeNull();
    expect(store.getState().checkout.step).toBe(1);
    expect(store.getState().checkout.transactionId).toBeNull();
  });

  it('calls fetchProducts after 2 seconds', () => {
    renderWithStore(<Step5Redirect />, {});
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(productService.getAll).toHaveBeenCalledTimes(1);
  });
});
