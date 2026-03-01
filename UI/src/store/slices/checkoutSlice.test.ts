import { describe, it, expect } from 'vitest';
import reducer, {
  initialCheckoutState,
  setStep,
  setProduct,
  setCustomer,
  setTransaction,
  setTransactionResult,
  setCardMeta,
  setDeliveryData,
  setDeliveryResult,
  resetCheckout,
} from './checkoutSlice';
import type { DeliveryResult } from '../../types';

describe('checkoutSlice', () => {
  it('returns initial state for unknown action', () => {
    expect(reducer(undefined, { type: '__unknown__' })).toEqual(initialCheckoutState);
  });

  it('initial state has step 1 and all nulls', () => {
    expect(initialCheckoutState.step).toBe(1);
    expect(initialCheckoutState.productId).toBeNull();
    expect(initialCheckoutState.customerId).toBeNull();
    expect(initialCheckoutState.transactionId).toBeNull();
    expect(initialCheckoutState.transactionResult).toBeNull();
    expect(initialCheckoutState.cardMeta).toBeNull();
    expect(initialCheckoutState.deliveryData).toBeNull();
    expect(initialCheckoutState.deliveryResult).toBeNull();
  });

  it('setStep updates the current step', () => {
    expect(reducer(initialCheckoutState, setStep(2)).step).toBe(2);
    expect(reducer(initialCheckoutState, setStep(5)).step).toBe(5);
  });

  it('setProduct updates productId', () => {
    const state = reducer(initialCheckoutState, setProduct('prod-abc'));
    expect(state.productId).toBe('prod-abc');
  });

  it('setCustomer updates customerId', () => {
    const state = reducer(initialCheckoutState, setCustomer('cust-abc'));
    expect(state.customerId).toBe('cust-abc');
  });

  it('setTransaction updates transactionId', () => {
    const state = reducer(initialCheckoutState, setTransaction('tx-abc'));
    expect(state.transactionId).toBe('tx-abc');
  });

  it('setTransactionResult updates transactionResult to APPROVED', () => {
    const state = reducer(initialCheckoutState, setTransactionResult('APPROVED'));
    expect(state.transactionResult).toBe('APPROVED');
  });

  it('setTransactionResult updates transactionResult to DECLINED', () => {
    const state = reducer(initialCheckoutState, setTransactionResult('DECLINED'));
    expect(state.transactionResult).toBe('DECLINED');
  });

  it('setTransactionResult updates transactionResult to ERROR', () => {
    const state = reducer(initialCheckoutState, setTransactionResult('ERROR'));
    expect(state.transactionResult).toBe('ERROR');
  });

  it('setCardMeta stores lastFour and brand', () => {
    const meta = { lastFour: '1111', brand: 'VISA' as const };
    const state = reducer(initialCheckoutState, setCardMeta(meta));
    expect(state.cardMeta).toEqual(meta);
  });

  it('setCardMeta accepts null brand', () => {
    const meta = { lastFour: '9999', brand: null };
    const state = reducer(initialCheckoutState, setCardMeta(meta));
    expect(state.cardMeta).toEqual(meta);
  });

  it('setDeliveryData stores all delivery fields', () => {
    const data = {
      fullName: 'Ana García',
      email: 'ana@test.com',
      phone: '3001234567',
      address: 'Calle 123 # 45-67',
      city: 'Bogotá',
    };
    const state = reducer(initialCheckoutState, setDeliveryData(data));
    expect(state.deliveryData).toEqual(data);
  });

  it('setDeliveryResult stores a delivery object', () => {
    const delivery: DeliveryResult = {
      id: 'del-1',
      transactionId: 'tx-1',
      customerId: 'cust-1',
      productId: 'prod-1',
      address: 'Calle 1',
      city: 'Medellín',
      status: 'PENDING',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      customer: { id: 'cust-1', email: 'test@test.com', fullName: 'Ana', phone: '300' },
      product: { id: 'prod-1', name: 'Prod', description: 'Desc', price: 100_000, imageUrl: '' },
    };
    const state = reducer(initialCheckoutState, setDeliveryResult(delivery));
    expect(state.deliveryResult).toEqual(delivery);
  });

  it('setDeliveryResult accepts null', () => {
    const withDelivery = { ...initialCheckoutState, deliveryResult: {} as DeliveryResult };
    const state = reducer(withDelivery, setDeliveryResult(null));
    expect(state.deliveryResult).toBeNull();
  });

  it('resetCheckout returns the initial state regardless of current state', () => {
    const modified = {
      ...initialCheckoutState,
      step: 4 as const,
      productId: 'prod-1',
      customerId: 'cust-1',
      transactionId: 'tx-1',
      transactionResult: 'APPROVED' as const,
    };
    const state = reducer(modified, resetCheckout());
    expect(state).toEqual(initialCheckoutState);
  });
});
