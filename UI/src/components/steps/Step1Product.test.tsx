import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithStore } from '../../test/renderWithStore';
import Step1Product from './Step1Product';
import { productService } from '../../services/api.service';
import type { Product } from '../../types';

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

const product1: Product = {
  id: 'p1',
  name: 'Zapatillas Air Max',
  description: 'Cómodas y ligeras',
  price: 200_000,
  stock: 5,
  imageUrl: 'https://example.com/shoe.jpg',
};

const outOfStockProduct: Product = {
  id: 'p2',
  name: 'Bolso Agotado',
  description: 'Sin stock',
  price: 100_000,
  stock: 0,
};

describe('Step1Product', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading skeletons while fetching', () => {
    vi.mocked(productService.getAll).mockReturnValue(new Promise(() => {})); // never resolves
    renderWithStore(<Step1Product />, {});
    // The skeleton elements are rendered while loading
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('shows products after successful fetch', async () => {
    vi.mocked(productService.getAll).mockResolvedValueOnce({
      data: { data: [product1] },
    });
    renderWithStore(<Step1Product />, {});
    await waitFor(() => {
      expect(screen.getByText('Zapatillas Air Max')).toBeInTheDocument();
    });
  });

  it('shows the stock badge for an available product', async () => {
    vi.mocked(productService.getAll).mockResolvedValueOnce({
      data: { data: [product1] },
    });
    renderWithStore(<Step1Product />, {});
    await waitFor(() => {
      expect(screen.getByText('5 en stock')).toBeInTheDocument();
    });
  });

  it('shows "Agotado" badge for out-of-stock product', async () => {
    vi.mocked(productService.getAll).mockResolvedValueOnce({
      data: { data: [outOfStockProduct] },
    });
    renderWithStore(<Step1Product />, {});
    await waitFor(() => {
      expect(screen.getByText('Agotado')).toBeInTheDocument();
    });
  });

  it('shows empty state when no products are returned', async () => {
    vi.mocked(productService.getAll).mockResolvedValueOnce({ data: { data: [] } });
    renderWithStore(<Step1Product />, {});
    await waitFor(() => {
      expect(screen.getByText(/no hay productos disponibles/i)).toBeInTheDocument();
    });
  });

  it('shows error message and retry button on fetch failure', async () => {
    vi.mocked(productService.getAll).mockRejectedValueOnce(new Error('Network error'));
    renderWithStore(<Step1Product />, {});
    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
      expect(screen.getByText(/reintentar/i)).toBeInTheDocument();
    });
  });

  it('clicking an available product advances to step 2', async () => {
    const user = userEvent.setup({ delay: null });
    vi.mocked(productService.getAll).mockResolvedValueOnce({
      data: { data: [product1] },
    });
    const { store } = renderWithStore(<Step1Product />, {});
    await waitFor(() => screen.getByText('Zapatillas Air Max'));
    await user.click(screen.getByText('Zapatillas Air Max'));
    expect(store.getState().checkout.step).toBe(2);
    expect(store.getState().checkout.productId).toBe('p1');
  });

  it('clicking an out-of-stock product does NOT advance step', async () => {
    const user = userEvent.setup({ delay: null });
    vi.mocked(productService.getAll).mockResolvedValueOnce({
      data: { data: [outOfStockProduct] },
    });
    const { store } = renderWithStore(<Step1Product />, {});
    await waitFor(() => screen.getByText('Bolso Agotado'));
    await user.click(screen.getByText('Bolso Agotado'));
    expect(store.getState().checkout.step).toBe(1);
  });

  it('shows the product description', async () => {
    vi.mocked(productService.getAll).mockResolvedValueOnce({
      data: { data: [product1] },
    });
    renderWithStore(<Step1Product />, {});
    await waitFor(() => {
      expect(screen.getByText('Cómodas y ligeras')).toBeInTheDocument();
    });
  });

  it('renders the page title', () => {
    vi.mocked(productService.getAll).mockReturnValue(new Promise(() => {}));
    renderWithStore(<Step1Product />, {});
    expect(screen.getByText('Elige tu producto')).toBeInTheDocument();
  });
});
