import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import productReducer from '../slices/productSlice';
import checkoutReducer, { initialCheckoutState } from '../slices/checkoutSlice';
import uiReducer from '../slices/uiSlice';
import { processCheckout, confirmPayment } from './checkout.thunks';
import { checkoutService } from '../../services/api.service';
import type { PaymentFormData, CheckoutState } from '../../types';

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

function makeStore(checkoutOverrides: Partial<CheckoutState> = {}) {
  return configureStore({
    reducer: { product: productReducer, checkout: checkoutReducer, ui: uiReducer },
    preloadedState: {
      checkout: { ...initialCheckoutState, ...checkoutOverrides },
    },
  });
}

const validFormData: PaymentFormData = {
  card: { number: '4111 1111 1111 1111', holder: 'Ana García', expiry: '12/29', cvv: '123' },
  delivery: { fullName: 'Ana García', email: 'ana@test.com', phone: '3001234567', address: 'Calle 123', city: 'Bogotá' },
};

const mockDelivery = {
  id: 'del-1',
  transactionId: 'tx-1',
  customerId: 'cust-1',
  productId: 'prod-1',
  address: 'Calle 123',
  city: 'Bogotá',
  status: 'PENDING',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  customer: { id: 'cust-1', email: 'ana@test.com', fullName: 'Ana García', phone: '300' },
  product: { id: 'prod-1', name: 'Test Product', description: 'Desc', price: 100_000, imageUrl: '' },
};

describe('processCheckout thunk', () => {
  beforeEach(() => vi.clearAllMocks());

  it('creates customer and transaction, stores cardMeta and advances to step 3', async () => {
    vi.mocked(checkoutService.createCustomer).mockResolvedValueOnce({
      data: { data: { id: 'cust-1' } },
    });
    vi.mocked(checkoutService.createTransaction).mockResolvedValueOnce({
      data: { data: { id: 'tx-1' } },
    });

    const store = makeStore();
    await store.dispatch(processCheckout({ formData: validFormData, productId: 'prod-1' }));

    const { checkout, ui } = store.getState();
    expect(checkout.step).toBe(3);
    expect(checkout.customerId).toBe('cust-1');
    expect(checkout.transactionId).toBe('tx-1');
    expect(checkout.cardMeta).toEqual({ lastFour: '1111', brand: 'VISA' });
    expect(checkout.deliveryData).toEqual(validFormData.delivery);
    expect(ui.loading).toBe(false);
    expect(ui.error).toBeNull();
  });

  it('handles flat API responses (no envelope)', async () => {
    vi.mocked(checkoutService.createCustomer).mockResolvedValueOnce({
      data: { id: 'cust-2' },
    });
    vi.mocked(checkoutService.createTransaction).mockResolvedValueOnce({
      data: { id: 'tx-2' },
    });

    const store = makeStore();
    await store.dispatch(processCheckout({ formData: validFormData, productId: 'prod-1' }));

    expect(store.getState().checkout.customerId).toBe('cust-2');
    expect(store.getState().checkout.transactionId).toBe('tx-2');
  });

  it('detects Mastercard brand correctly', async () => {
    vi.mocked(checkoutService.createCustomer).mockResolvedValueOnce({ data: { id: 'c1' } });
    vi.mocked(checkoutService.createTransaction).mockResolvedValueOnce({ data: { id: 't1' } });

    const mcFormData: PaymentFormData = {
      ...validFormData,
      card: { ...validFormData.card, number: '5500 0000 0000 0004' },
    };
    const store = makeStore();
    await store.dispatch(processCheckout({ formData: mcFormData, productId: 'prod-1' }));
    expect(store.getState().checkout.cardMeta?.brand).toBe('MASTERCARD');
  });

  it('sets error and rejects when createCustomer fails (no connection)', async () => {
    vi.mocked(checkoutService.createCustomer).mockRejectedValueOnce({ response: undefined });

    const store = makeStore();
    const result = await store.dispatch(processCheckout({ formData: validFormData, productId: 'prod-1' }));

    expect(result.meta.requestStatus).toBe('rejected');
    expect(store.getState().checkout.step).toBe(1);
    expect(store.getState().ui.error).toContain('Sin conexión');
    expect(store.getState().ui.loading).toBe(false);
  });

  it('returns customer-context error for 400 on customer endpoint', async () => {
    vi.mocked(checkoutService.createCustomer).mockRejectedValueOnce({
      response: { status: 400, data: {} },
      config: { url: '/customers' },
    });

    const store = makeStore();
    await store.dispatch(processCheckout({ formData: validFormData, productId: 'prod-1' }));
    expect(store.getState().ui.error).toContain('nombre completo');
  });

  it('returns transaction-context error for 400 on transactions endpoint', async () => {
    vi.mocked(checkoutService.createCustomer).mockResolvedValueOnce({ data: { id: 'c1' } });
    vi.mocked(checkoutService.createTransaction).mockRejectedValueOnce({
      response: { status: 400, data: {} },
      config: { url: '/transactions' },
    });

    const store = makeStore();
    await store.dispatch(processCheckout({ formData: validFormData, productId: 'prod-1' }));
    expect(store.getState().ui.error).toContain('producto ya no está disponible');
  });

  it('returns 500 error message', async () => {
    vi.mocked(checkoutService.createCustomer).mockRejectedValueOnce({
      response: { status: 500, data: {} },
      config: { url: '/customers' },
    });

    const store = makeStore();
    await store.dispatch(processCheckout({ formData: validFormData, productId: 'prod-1' }));
    expect(store.getState().ui.error).toContain('servicio no está disponible');
  });
});

describe('confirmPayment thunk', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects immediately when there is no transactionId in state', async () => {
    const store = makeStore({ transactionId: null });
    const result = await store.dispatch(confirmPayment({ card: validFormData.card }));

    expect(result.meta.requestStatus).toBe('rejected');
    expect(store.getState().checkout.step).toBe(1);
    expect(store.getState().ui.error).toContain('inicia el proceso');
  });

  it('rejects immediately when there is no deliveryData in state', async () => {
    const store = makeStore({ transactionId: 'tx-1', deliveryData: null });
    const result = await store.dispatch(confirmPayment({ card: validFormData.card }));

    expect(result.meta.requestStatus).toBe('rejected');
    expect(store.getState().ui.error).toContain('datos de entrega');
  });

  it('processes APPROVED payment: sets result, fetches delivery, advances to step 4', async () => {
    vi.mocked(checkoutService.processPayment).mockResolvedValueOnce({ data: {} });
    vi.mocked(checkoutService.getTransaction).mockResolvedValueOnce({
      data: { data: { status: 'APPROVED' } },
    });
    vi.mocked(checkoutService.getDelivery).mockResolvedValueOnce({
      data: { data: mockDelivery },
    });

    const store = makeStore({
      transactionId: 'tx-1',
      deliveryData: validFormData.delivery,
    });
    await store.dispatch(confirmPayment({ card: validFormData.card }));

    const { checkout, ui } = store.getState();
    expect(checkout.transactionResult).toBe('APPROVED');
    expect(checkout.step).toBe(4);
    expect(checkout.deliveryResult).toEqual(mockDelivery);
    expect(ui.loading).toBe(false);
  });

  it('processes DECLINED payment: sets result and advances to step 4, does not fetch delivery', async () => {
    vi.mocked(checkoutService.processPayment).mockResolvedValueOnce({ data: {} });
    vi.mocked(checkoutService.getTransaction).mockResolvedValueOnce({
      data: { data: { status: 'DECLINED' } },
    });

    const store = makeStore({
      transactionId: 'tx-1',
      deliveryData: validFormData.delivery,
    });
    await store.dispatch(confirmPayment({ card: validFormData.card }));

    expect(store.getState().checkout.transactionResult).toBe('DECLINED');
    expect(store.getState().checkout.step).toBe(4);
    expect(checkoutService.getDelivery).not.toHaveBeenCalled();
  });

  it('sets ERROR and advances to step 4 when processPayment throws', async () => {
    vi.mocked(checkoutService.processPayment).mockRejectedValueOnce({
      response: { status: 400, data: { message: 'Tarjeta inválida' } },
      config: { url: '/transactions/tx-1/pay' },
    });

    const store = makeStore({
      transactionId: 'tx-1',
      deliveryData: validFormData.delivery,
    });
    const result = await store.dispatch(confirmPayment({ card: validFormData.card }));

    expect(result.meta.requestStatus).toBe('rejected');
    expect(store.getState().checkout.transactionResult).toBe('ERROR');
    expect(store.getState().checkout.step).toBe(4);
  });

  it('silently continues when getDelivery fails after APPROVED', async () => {
    vi.mocked(checkoutService.processPayment).mockResolvedValueOnce({ data: {} });
    vi.mocked(checkoutService.getTransaction).mockResolvedValueOnce({
      data: { data: { status: 'APPROVED' } },
    });
    vi.mocked(checkoutService.getDelivery).mockRejectedValueOnce(new Error('Delivery not found'));

    const store = makeStore({
      transactionId: 'tx-1',
      deliveryData: validFormData.delivery,
    });
    await store.dispatch(confirmPayment({ card: validFormData.card }));

    expect(store.getState().checkout.transactionResult).toBe('APPROVED');
    expect(store.getState().checkout.deliveryResult).toBeNull();
    expect(store.getState().checkout.step).toBe(4);
  });

  it('parses MM/YY expiry and strips spaces from card number before sending', async () => {
    vi.mocked(checkoutService.processPayment).mockResolvedValueOnce({ data: {} });
    vi.mocked(checkoutService.getTransaction).mockResolvedValueOnce({
      data: { data: { status: 'APPROVED' } },
    });
    vi.mocked(checkoutService.getDelivery).mockResolvedValueOnce({ data: { data: mockDelivery } });

    const store = makeStore({
      transactionId: 'tx-1',
      deliveryData: validFormData.delivery,
    });
    await store.dispatch(confirmPayment({ card: { number: '4111 1111 1111 1111', holder: 'Ana', expiry: '12/29', cvv: '123' } }));

    expect(checkoutService.processPayment).toHaveBeenCalledWith(
      'tx-1',
      expect.objectContaining({
        number: '4111111111111111',
        expMonth: '12',
        expYear: '29',
      }),
    );
  });
});
