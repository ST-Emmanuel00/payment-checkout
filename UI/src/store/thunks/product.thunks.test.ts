import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import productReducer from '../slices/productSlice';
import checkoutReducer from '../slices/checkoutSlice';
import uiReducer from '../slices/uiSlice';
import { fetchProducts, fetchProductById } from './product.thunks';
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

function makeStore() {
  return configureStore({
    reducer: { product: productReducer, checkout: checkoutReducer, ui: uiReducer },
  });
}

const sampleProducts = [
  { id: 'p1', name: 'Prod 1', description: 'Desc', price: 100_000, stock: 5 },
  { id: 'p2', name: 'Prod 2', description: 'Desc', price: 50_000, stock: 0 },
];

describe('fetchProducts thunk', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('stores products when response uses { data: { data: [...] } } envelope', async () => {
    vi.mocked(productService.getAll).mockResolvedValueOnce({ data: { data: sampleProducts } });
    const store = makeStore();
    await store.dispatch(fetchProducts());
    expect(store.getState().product.items).toEqual(sampleProducts);
    expect(store.getState().product.loading).toBe(false);
    expect(store.getState().product.error).toBeNull();
  });

  it('stores products when response is a direct array', async () => {
    vi.mocked(productService.getAll).mockResolvedValueOnce({ data: sampleProducts });
    const store = makeStore();
    await store.dispatch(fetchProducts());
    expect(store.getState().product.items).toEqual(sampleProducts);
  });

  it('auto-selects the first product on success', async () => {
    vi.mocked(productService.getAll).mockResolvedValueOnce({ data: { data: sampleProducts } });
    const store = makeStore();
    await store.dispatch(fetchProducts());
    expect(store.getState().product.selected).toEqual(sampleProducts[0]);
  });

  it('sets the error message on API failure', async () => {
    vi.mocked(productService.getAll).mockRejectedValueOnce(new Error('Network error'));
    const store = makeStore();
    await store.dispatch(fetchProducts());
    expect(store.getState().product.error).toBe('Network error');
    expect(store.getState().product.loading).toBe(false);
  });

  it('uses fallback message when error has no message property', async () => {
    vi.mocked(productService.getAll).mockRejectedValueOnce('string-error');
    const store = makeStore();
    await store.dispatch(fetchProducts());
    expect(store.getState().product.error).toBe('Error al cargar productos');
  });
});

describe('fetchProductById thunk', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sets selected product when response uses { data: { data: {...} } } envelope', async () => {
    vi.mocked(productService.getById).mockResolvedValueOnce({
      data: { data: sampleProducts[0] },
    });
    const store = makeStore();
    await store.dispatch(fetchProductById('p1'));
    expect(store.getState().product.selected).toEqual(sampleProducts[0]);
    expect(store.getState().product.loading).toBe(false);
  });

  it('sets selected product when response is the raw object', async () => {
    vi.mocked(productService.getById).mockResolvedValueOnce({ data: sampleProducts[1] });
    const store = makeStore();
    await store.dispatch(fetchProductById('p2'));
    expect(store.getState().product.selected).toEqual(sampleProducts[1]);
  });

  it('sets error message on API failure', async () => {
    vi.mocked(productService.getById).mockRejectedValueOnce(new Error('Not found'));
    const store = makeStore();
    await store.dispatch(fetchProductById('nonexistent'));
    expect(store.getState().product.error).toBe('Not found');
    expect(store.getState().product.loading).toBe(false);
  });

  it('uses fallback message when error has no message property', async () => {
    vi.mocked(productService.getById).mockRejectedValueOnce(42);
    const store = makeStore();
    await store.dispatch(fetchProductById('x'));
    expect(store.getState().product.error).toBe('Error al cargar producto');
  });
});
