import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithStore } from '../../test/renderWithStore';
import DeliveryPage from './DeliveryPage';
import type { DeliveryResult } from '../../types';

const mockDelivery: DeliveryResult = {
  id: 'del-abc-123',
  transactionId: 'tx-abc-456',
  customerId: 'cust-1',
  productId: 'prod-1',
  address: 'Calle 123 # 45-67',
  city: 'Medellín',
  status: 'PENDING',
  createdAt: '2024-06-15T10:30:00Z',
  updatedAt: '2024-06-15T10:30:00Z',
  customer: {
    id: 'cust-1',
    email: 'ana@test.com',
    fullName: 'Ana García',
    phone: '3001234567',
  },
  product: {
    id: 'prod-1',
    name: 'Zapatillas Air Max',
    description: 'Cómodas y ligeras',
    price: 200_000,
    imageUrl: 'https://example.com/shoe.jpg',
  },
};

describe('DeliveryPage', () => {
  it('renders nothing when deliveryResult is null', () => {
    const { container } = renderWithStore(<DeliveryPage />, {
      checkout: { deliveryResult: null },
    });
    expect(container.firstChild).toBeNull();
  });

  it('shows "Entrega confirmada" heading', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('Entrega confirmada')).toBeInTheDocument();
  });

  it('shows the product name', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('Zapatillas Air Max')).toBeInTheDocument();
  });

  it('shows the customer full name', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('Ana García')).toBeInTheDocument();
  });

  it('shows the customer email', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('ana@test.com')).toBeInTheDocument();
  });

  it('shows the delivery address', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('Calle 123 # 45-67')).toBeInTheDocument();
  });

  it('shows the delivery city', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('Medellín')).toBeInTheDocument();
  });

  it('shows the delivery status', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('PENDING')).toBeInTheDocument();
  });

  it('shows the delivery ID', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('del-abc-123')).toBeInTheDocument();
  });

  it('shows the transaction ID', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    expect(screen.getByText('tx-abc-456')).toBeInTheDocument();
  });

  it('"Finalizar" button dispatches setStep(5)', async () => {
    const user = userEvent.setup({ delay: null });
    const { store } = renderWithStore(<DeliveryPage />, {
      checkout: { deliveryResult: mockDelivery, step: 4 },
    });
    await user.click(screen.getByRole('button', { name: /finalizar/i }));
    expect(store.getState().checkout.step).toBe(5);
  });

  it('shows product image when imageUrl is provided', () => {
    renderWithStore(<DeliveryPage />, { checkout: { deliveryResult: mockDelivery } });
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'https://example.com/shoe.jpg');
  });

  it('shows placeholder when product has no imageUrl', () => {
    const withoutImage: DeliveryResult = {
      ...mockDelivery,
      product: { ...mockDelivery.product, imageUrl: '' },
    };
    const { container } = renderWithStore(<DeliveryPage />, {
      checkout: { deliveryResult: withoutImage },
    });
    // No img element when imageUrl is falsy
    expect(container.querySelector('img')).toBeNull();
  });
});
