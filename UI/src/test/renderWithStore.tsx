import React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import productReducer from '../store/slices/productSlice';
import checkoutReducer, { initialCheckoutState } from '../store/slices/checkoutSlice';
import uiReducer from '../store/slices/uiSlice';
import type { CheckoutState, ProductState, UiState } from '../types';

export interface PreloadedState {
  checkout?: Partial<CheckoutState>;
  product?: Partial<ProductState>;
  ui?: Partial<UiState>;
}

export function makeStore(preloadedState: PreloadedState = {}) {
  return configureStore({
    reducer: {
      product: productReducer,
      checkout: checkoutReducer,
      ui: uiReducer,
    },
    preloadedState: {
      checkout: { ...initialCheckoutState, ...preloadedState.checkout },
      product: {
        items: [],
        selected: null,
        loading: false,
        error: null,
        ...preloadedState.product,
      },
      ui: { loading: false, error: null, ...preloadedState.ui },
    },
  });
}

export function renderWithStore(
  ui: React.ReactElement,
  preloadedState: PreloadedState = {},
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  const store = makeStore(preloadedState);
  return {
    ...render(<Provider store={store}>{ui}</Provider>, options),
    store,
  };
}
