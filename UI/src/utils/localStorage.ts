import type { CheckoutState } from '../types';

const PERSISTED_KEYS: (keyof CheckoutState)[] = [
  'step',
  'productId',
  'customerId',
  'transactionId',
  'transactionResult',
];

export const saveCheckoutState = (state: CheckoutState): void => {
  const partial = PERSISTED_KEYS.reduce(
    (acc, key) => ({ ...acc, [key]: state[key] }),
    {} as Partial<CheckoutState>,
  );
  localStorage.setItem('checkout', JSON.stringify(partial));
};

export const loadCheckoutState = (): Partial<CheckoutState> => {
  try {
    const raw = localStorage.getItem('checkout');
    return raw ? (JSON.parse(raw) as Partial<CheckoutState>) : {};
  } catch {
    return {};
  }
};

export const clearCheckoutState = (): void => {
  localStorage.removeItem('checkout');
};
