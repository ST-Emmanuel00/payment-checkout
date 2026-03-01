import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithStore } from '../../test/renderWithStore';
import Step2PaymentForm from './Step2PaymentForm';
import { checkoutService } from '../../services/api.service';
import type { Product } from '../../types';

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
  name: 'Producto Test',
  description: 'Desc',
  price: 100_000,
  stock: 5,
};

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByPlaceholderText('0000 0000 0000 0000'), '4111111111111111');
  await user.type(screen.getByPlaceholderText('Nombre en la tarjeta'), 'Ana García');
  await user.type(screen.getByPlaceholderText('12/29'), '1229');
  await user.type(screen.getByPlaceholderText('•••'), '123');
  await user.type(screen.getByPlaceholderText('Ana García'), 'Ana García');
  await user.type(screen.getByPlaceholderText('ana@email.com'), 'ana@test.com');
  await user.type(screen.getByPlaceholderText('+57 300 000 0000'), '3001234567');
  await user.type(screen.getByPlaceholderText('Calle 123 # 45-67'), 'Calle 123');
  await user.type(screen.getByPlaceholderText('Bogotá'), 'Bogotá');
}

describe('Step2PaymentForm', () => {
  const onCardReady = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the modal with title "Datos de pago"', () => {
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
    });
    expect(screen.getByText('Datos de pago')).toBeInTheDocument();
  });

  it('renders card section and delivery section labels', () => {
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
    });
    expect(screen.getByText('Tarjeta')).toBeInTheDocument();
    expect(screen.getByText('Entrega')).toBeInTheDocument();
  });

  it('closes modal (goes to step 1) when X button is clicked', async () => {
    const user = userEvent.setup({ delay: null });
    const { store } = renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
      checkout: { step: 2 },
    });
    await user.click(screen.getByLabelText('Cerrar'));
    expect(store.getState().checkout.step).toBe(1);
  });

  it('shows validation errors when submitting an empty form', async () => {
    const user = userEvent.setup({ delay: null });
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
    });
    await user.click(screen.getByRole('button', { name: /revisar pedido/i }));
    await waitFor(() => {
      // Multiple "Requerido" messages should appear
      expect(screen.getAllByText('Requerido').length).toBeGreaterThan(0);
    });
  });

  it('shows "Email inválido" error for a malformed email', async () => {
    const user = userEvent.setup({ delay: null });
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
    });
    await user.type(screen.getByPlaceholderText('ana@email.com'), 'not-an-email');
    await user.click(screen.getByRole('button', { name: /revisar pedido/i }));
    await waitFor(() => {
      expect(screen.getByText('Email inválido')).toBeInTheDocument();
    });
  });

  it('shows Luhn error for invalid card number', async () => {
    const user = userEvent.setup({ delay: null });
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
    });
    const cardInput = screen.getByPlaceholderText('0000 0000 0000 0000');
    await user.type(cardInput, '4111111111111112'); // invalid Luhn
    await user.tab(); // trigger blur
    await waitFor(() => {
      expect(screen.getByText('Número de tarjeta inválido')).toBeInTheDocument();
    });
  });

  it('shows "Formato MM/AA" error for incomplete expiry', async () => {
    const user = userEvent.setup({ delay: null });
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
    });
    await user.type(screen.getByPlaceholderText('0000 0000 0000 0000'), '4111111111111111');
    await user.type(screen.getByPlaceholderText('Nombre en la tarjeta'), 'Ana');
    await user.type(screen.getByPlaceholderText('12/29'), '1');
    await user.type(screen.getByPlaceholderText('•••'), '123');
    await user.click(screen.getByRole('button', { name: /revisar pedido/i }));
    await waitFor(() => {
      expect(screen.getByText('Formato MM/AA')).toBeInTheDocument();
    });
  });

  it('shows "Tarjeta vencida" for past expiry date', async () => {
    const user = userEvent.setup({ delay: null });
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
    });
    await user.type(screen.getByPlaceholderText('0000 0000 0000 0000'), '4111111111111111');
    await user.type(screen.getByPlaceholderText('Nombre en la tarjeta'), 'Ana');
    await user.type(screen.getByPlaceholderText('12/29'), '0120'); // Jan 2020
    await user.type(screen.getByPlaceholderText('•••'), '123');
    await user.click(screen.getByRole('button', { name: /revisar pedido/i }));
    await waitFor(() => {
      expect(screen.getByText('Tarjeta vencida')).toBeInTheDocument();
    });
  });

  it('shows UI error message from store', () => {
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
      ui: { loading: false, error: 'Error del servidor' },
    });
    expect(screen.getByText('Error del servidor')).toBeInTheDocument();
  });

  it('shows loading spinner when ui.loading is true', () => {
    renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
      ui: { loading: true, error: null },
    });
    expect(screen.getByText(/procesando/i)).toBeInTheDocument();
  });

  it('dispatches processCheckout and calls onCardReady on valid submit', async () => {
    vi.mocked(checkoutService.createCustomer).mockResolvedValueOnce({ data: { id: 'c1' } });
    vi.mocked(checkoutService.createTransaction).mockResolvedValueOnce({ data: { id: 't1' } });

    const user = userEvent.setup({ delay: null });
    const { store } = renderWithStore(<Step2PaymentForm onCardReady={onCardReady} />, {
      product: { selected: selectedProduct },
      checkout: { step: 2 },
    });

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /revisar pedido/i }));

    await waitFor(() => {
      expect(store.getState().checkout.step).toBe(3);
    });
    expect(onCardReady).toHaveBeenCalledOnce();
  });
});
