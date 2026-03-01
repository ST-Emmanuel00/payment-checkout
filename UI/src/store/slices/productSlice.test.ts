import { describe, it, expect } from 'vitest';
import reducer, { selectProduct, updateStockLocally } from './productSlice';
import { fetchProducts, fetchProductById } from '../thunks/product.thunks';
import type { Product, ProductState } from '../../types';

const product1: Product = {
  id: 'prod-1',
  name: 'Producto 1',
  description: 'Descripción 1',
  price: 100_000,
  stock: 5,
  imageUrl: 'https://example.com/img1.jpg',
};

const product2: Product = {
  id: 'prod-2',
  name: 'Producto 2',
  description: 'Descripción 2',
  price: 200_000,
  stock: 0,
};

const initialState: ProductState = {
  items: [],
  selected: null,
  loading: false,
  error: null,
};

describe('productSlice', () => {
  it('returns initial state for unknown action', () => {
    expect(reducer(undefined, { type: '__unknown__' })).toEqual(initialState);
  });

  describe('selectProduct', () => {
    it('sets the selected product', () => {
      const state = reducer(initialState, selectProduct(product1));
      expect(state.selected).toEqual(product1);
    });

    it('replaces a previously selected product', () => {
      const withSelected = { ...initialState, selected: product1 };
      const state = reducer(withSelected, selectProduct(product2));
      expect(state.selected).toEqual(product2);
    });
  });

  describe('updateStockLocally', () => {
    it('updates the stock of the matching item in the list', () => {
      const state = reducer(
        { ...initialState, items: [product1, product2] },
        updateStockLocally({ id: 'prod-1', stock: 2 }),
      );
      expect(state.items.find((p) => p.id === 'prod-1')!.stock).toBe(2);
      expect(state.items.find((p) => p.id === 'prod-2')!.stock).toBe(0);
    });

    it('also updates the selected product when IDs match', () => {
      const state = reducer(
        { ...initialState, items: [product1], selected: product1 },
        updateStockLocally({ id: 'prod-1', stock: 0 }),
      );
      expect(state.selected!.stock).toBe(0);
    });

    it('does not update selected when it is a different product', () => {
      const state = reducer(
        { ...initialState, items: [product1, product2], selected: product2 },
        updateStockLocally({ id: 'prod-1', stock: 0 }),
      );
      expect(state.selected!.stock).toBe(product2.stock);
    });

    it('does nothing when the product ID is not found', () => {
      const state = reducer(
        { ...initialState, items: [product1] },
        updateStockLocally({ id: 'nonexistent', stock: 99 }),
      );
      expect(state.items[0].stock).toBe(product1.stock);
    });
  });

  describe('fetchProducts extraReducers', () => {
    it('sets loading to true and clears error on pending', () => {
      const state = reducer(
        { ...initialState, error: 'previous error' },
        { type: fetchProducts.pending.type },
      );
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('sets items and stops loading on fulfilled', () => {
      const state = reducer(
        { ...initialState, loading: true },
        { type: fetchProducts.fulfilled.type, payload: [product1, product2] },
      );
      expect(state.loading).toBe(false);
      expect(state.items).toEqual([product1, product2]);
    });

    it('auto-selects the first product when none is currently selected', () => {
      const state = reducer(
        initialState,
        { type: fetchProducts.fulfilled.type, payload: [product1, product2] },
      );
      expect(state.selected).toEqual(product1);
    });

    it('does NOT overwrite an existing selection on fulfilled', () => {
      const state = reducer(
        { ...initialState, selected: product2 },
        { type: fetchProducts.fulfilled.type, payload: [product1, product2] },
      );
      expect(state.selected).toEqual(product2);
    });

    it('does not auto-select when the payload is empty', () => {
      const state = reducer(
        initialState,
        { type: fetchProducts.fulfilled.type, payload: [] },
      );
      expect(state.selected).toBeNull();
    });

    it('sets error and stops loading on rejected', () => {
      const state = reducer(
        { ...initialState, loading: true },
        { type: fetchProducts.rejected.type, payload: 'Network error' },
      );
      expect(state.loading).toBe(false);
      expect(state.error).toBe('Network error');
    });
  });

  describe('fetchProductById extraReducers', () => {
    it('sets loading to true on pending', () => {
      const state = reducer(initialState, { type: fetchProductById.pending.type });
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('sets selected product and stops loading on fulfilled', () => {
      const state = reducer(
        { ...initialState, loading: true },
        { type: fetchProductById.fulfilled.type, payload: product1 },
      );
      expect(state.loading).toBe(false);
      expect(state.selected).toEqual(product1);
    });

    it('sets error and stops loading on rejected', () => {
      const state = reducer(
        { ...initialState, loading: true },
        { type: fetchProductById.rejected.type, payload: 'Not found' },
      );
      expect(state.loading).toBe(false);
      expect(state.error).toBe('Not found');
    });
  });
});
