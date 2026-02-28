import { configureStore, type Middleware } from '@reduxjs/toolkit';
import productReducer from './slices/productSlice';
import checkoutReducer from './slices/checkoutSlice';
import uiReducer from './slices/uiSlice';
import { saveCheckoutState, loadCheckoutState } from '../utils/localStorage';
import { initialCheckoutState } from './slices/checkoutSlice';

const localStorageMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);
  const { checkout } = store.getState() as { checkout: ReturnType<typeof checkoutReducer> };
  saveCheckoutState(checkout);
  return result;
};

export const store = configureStore({
  reducer: {
    product: productReducer,
    checkout: checkoutReducer,
    ui: uiReducer,
  },
  preloadedState: {
    checkout: { ...initialCheckoutState, ...loadCheckoutState() },
  },
  middleware: (getDefault) => getDefault().concat(localStorageMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
