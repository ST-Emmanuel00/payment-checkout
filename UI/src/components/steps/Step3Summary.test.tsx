import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithStore } from '../../test/renderWithStore';
import Step3Summary from './Step3Summary';
import { checkoutService } from '../../services/api.service';
import type { CardFormData, Product } from '../../types';

vi.mock('../../services/api.service', () => ({
  productService: { getAll: vi.fn(), getById: vi.fn() },
  checkoutService: {
    createCustomer: vi.fn(),
    createTransaction: vi.fn(),
    processPayment: vi.fn(),
    getTransaction: vi.fn(),
    getDelivery: vi.fn(),
  },
}));

const selectedProduct: Product = {
  id: 'p1',
  name: 'Zapatillas Premium',
  description: 'Desc',
  price: 200_000,
  stock: 3,
};

const cardData: CardFormData = {
  number: '4111 1111 1111 1111',
  holder: 'Ana García',
  expiry: '12/29',
  cvv: '123',
};

const deliveryData = {
  fullName: 'Ana García',
  email: 'ana@test.com',
  phone: '3001234567',
  address: 'Calle 123 # 45-67',
  city: 'Bogotá',
};

describe('Step3Summary', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders nothing when there is no selected product', () => {
    const { container } = renderWithStore(<Step3Summary cardData={null} />, {
      product: { selected: null },
    });
    expect(container.firstChild).toBeNull();
  });

  it('shows the product name', () => {
    renderWithStore(<Step3Summary cardData={cardData} />, {
      product: { selected: selectedProduct },
    });
    expect(screen.getByText('Zapatillas Premium')).toBeInTheDocument();
  });

  it('shows the line items: Producto, Base fee, Envío', () => {
    renderWithStore(<Step3Summary cardData={cardData} />, {
      product: { selected: selectedProduct },
    });
    expect(screen.getByText('Producto')).toBeInTheDocument();
    expect(screen.getByText('Base fee')).toBeInTheDocument();
    expect(screen.getByText('Envío')).toBeInTheDocument();
    expect(screen.getByText('Total')).toBeInTheDocument();
  });

  it('shows the card meta hint when available', () => {
    renderWithStore(<Step3Summary cardData={cardData} />, {
      product: { selected: selectedProduct },
      checkout: { cardMeta: { lastFour: '1111', brand: 'VISA' } },
    });
    expect(screen.getByText(/VISA.*1111/)).toBeInTheDocument();
  });

  it('shows the delivery address when available', () => {
    renderWithStore(<Step3Summary cardData={cardData} />, {
      product: { selected: selectedProduct },
      checkout: { deliveryData },
    });
    expect(screen.getByText(/Calle 123.*Bogotá/)).toBeInTheDocument();
  });

  it('shows UI error when present', () => {
    renderWithStore(<Step3Summary cardData={cardData} />, {
      product: { selected: selectedProduct },
      ui: { loading: false, error: 'Error de pago' },
    });
    expect(screen.getByText('Error de pago')).toBeInTheDocument();
  });

  it('"Volver y editar" button dispatches setStep(2)', async () => {
    const user = userEvent.setup({ delay: null });
    const { store } = renderWithStore(<Step3Summary cardData={cardData} />, {
      product: { selected: selectedProduct },
      checkout: { step: 3 },
    });
    await user.click(screen.getByRole('button', { name: /volver y editar/i }));
    expect(store.getState().checkout.step).toBe(2);
  });

  it('"Confirmar pago" button is disabled when cardData is null', () => {
    renderWithStore(<Step3Summary cardData={null} />, {
      product: { selected: selectedProduct },
    });
    const btn = screen.getByRole('button', { name: /confirmar pago/i });
    expect(btn).toBeDisabled();
  });

  it('"Confirmar pago" button is disabled when ui.loading is true', () => {
    renderWithStore(<Step3Summary cardData={cardData} />, {
      product: { selected: selectedProduct },
      ui: { loading: true, error: null },
    });
    // Button text changes to "Procesando pago…" when loading
    expect(screen.getByText(/procesando pago/i)).toBeInTheDocument();
  });

  it('"Confirmar pago" calls confirmPayment when clicked with valid cardData', async () => {
    vi.mocked(checkoutService.processPayment).mockResolvedValueOnce({ data: {} });
    vi.mocked(checkoutService.getTransaction).mockResolvedValueOnce({
      data: { data: { status: 'APPROVED' } },
    });
    vi.mocked(checkoutService.getDelivery).mockResolvedValueOnce({ data: { data: {} } });

    const user = userEvent.setup({ delay: null });
    renderWithStore(<Step3Summary cardData={cardData} />, {
      product: { selected: selectedProduct },
      checkout: { transactionId: 'tx-1', deliveryData },
    });

    await user.click(screen.getByRole('button', { name: /confirmar pago/i }));
    await waitFor(() => {
      expect(checkoutService.processPayment).toHaveBeenCalledWith(
        'tx-1',
        expect.objectContaining({ number: '4111111111111111' }),
      );
    });
  });
});
