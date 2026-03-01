import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithStore } from '../test/renderWithStore';
import CheckoutPage from './CheckoutPage';
import { productService } from '../services/api.service';
import type { DeliveryResult, Product } from '../types';

vi.mock('../services/api.service', () => ({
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

const sampleProduct: Product = {
  id: 'p1',
  name: 'Producto Checkout',
  description: 'Desc',
  price: 100_000,
  stock: 3,
};

const sampleDelivery: DeliveryResult = {
  id: 'del-1',
  transactionId: 'tx-1',
  customerId: 'cust-1',
  productId: 'p1',
  address: 'Calle 1',
  city: 'Bogotá',
  status: 'PENDING',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  customer: { id: 'cust-1', email: 'a@b.com', fullName: 'Ana', phone: '300' },
  product: { id: 'p1', name: 'Producto', description: 'D', price: 100_000, imageUrl: '' },
};

describe('CheckoutPage — step routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(productService.getAll).mockResolvedValue({ data: { data: [sampleProduct] } });
  });

  it('step 1: renders the product listing page', async () => {
    renderWithStore(<CheckoutPage />, { checkout: { step: 1 } });
    await waitFor(() => {
      expect(screen.getByText('Elige tu producto')).toBeInTheDocument();
    });
  });

  it('step 2: renders the payment form modal alongside the product list', async () => {
    renderWithStore(<CheckoutPage />, {
      checkout: { step: 2 },
      product: { selected: sampleProduct, items: [sampleProduct] },
    });
    await waitFor(() => {
      expect(screen.getByText('Datos de pago')).toBeInTheDocument();
    });
  });

  it('step 3: renders the order summary backdrop alongside the product list', () => {
    renderWithStore(<CheckoutPage />, {
      checkout: { step: 3 },
      product: { selected: sampleProduct, items: [sampleProduct] },
    });
    expect(screen.getByText('Resumen del pedido')).toBeInTheDocument();
    expect(screen.getByText('Producto Checkout')).toBeInTheDocument();
  });

  it('step 4 without deliveryResult: renders Step4Result', () => {
    renderWithStore(<CheckoutPage />, {
      checkout: {
        step: 4,
        transactionResult: 'APPROVED',
        deliveryResult: null,
      },
    });
    expect(screen.getByText('Pago aprobado')).toBeInTheDocument();
  });

  it('step 4 with deliveryResult: renders DeliveryPage', () => {
    renderWithStore(<CheckoutPage />, {
      checkout: {
        step: 4,
        transactionResult: 'APPROVED',
        deliveryResult: sampleDelivery,
      },
    });
    expect(screen.getByText('Entrega confirmada')).toBeInTheDocument();
  });

  it('step 5: renders Step5Redirect', () => {
    vi.useFakeTimers();
    renderWithStore(<CheckoutPage />, { checkout: { step: 5 } });
    expect(screen.getByText('Redirigiendo…')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('step 1 with DECLINED result: renders Step4Result (step routing)', () => {
    // step 4 + DECLINED + no delivery → Step4Result
    renderWithStore(<CheckoutPage />, {
      checkout: {
        step: 4,
        transactionResult: 'DECLINED',
        deliveryResult: null,
      },
    });
    expect(screen.getByText('Pago rechazado')).toBeInTheDocument();
  });
});
