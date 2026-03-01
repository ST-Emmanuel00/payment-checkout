import { describe, it, expect, beforeEach } from 'vitest';
import { saveCheckoutState, loadCheckoutState, clearCheckoutState } from './localStorage';
import type { CheckoutState } from '../types';

const baseState: CheckoutState = {
  step: 1,
  productId: null,
  customerId: null,
  transactionId: null,
  transactionResult: null,
  cardMeta: null,
  deliveryData: null,
  deliveryResult: null,
};

describe('localStorage utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveCheckoutState', () => {
    it('writes checkout key to localStorage', () => {
      saveCheckoutState(baseState);
      expect(localStorage.getItem('checkout')).not.toBeNull();
    });

    it('persists step, productId, customerId, transactionId and transactionResult', () => {
      const state: CheckoutState = {
        ...baseState,
        step: 3,
        productId: 'prod-1',
        customerId: 'cust-1',
        transactionId: 'tx-1',
        transactionResult: 'APPROVED',
      };
      saveCheckoutState(state);
      const saved = JSON.parse(localStorage.getItem('checkout')!);
      expect(saved.step).toBe(3);
      expect(saved.productId).toBe('prod-1');
      expect(saved.customerId).toBe('cust-1');
      expect(saved.transactionId).toBe('tx-1');
      expect(saved.transactionResult).toBe('APPROVED');
    });

    it('does NOT persist cardMeta, deliveryData or deliveryResult', () => {
      const state: CheckoutState = {
        ...baseState,
        cardMeta: { lastFour: '1111', brand: 'VISA' },
        deliveryData: { fullName: 'Ana', email: 'a@b.com', phone: '300', address: 'Calle', city: 'Bogotá' },
      };
      saveCheckoutState(state);
      const saved = JSON.parse(localStorage.getItem('checkout')!);
      expect(saved.cardMeta).toBeUndefined();
      expect(saved.deliveryData).toBeUndefined();
      expect(saved.deliveryResult).toBeUndefined();
    });
  });

  describe('loadCheckoutState', () => {
    it('returns empty object when localStorage is empty', () => {
      expect(loadCheckoutState()).toEqual({});
    });

    it('returns the previously saved state', () => {
      saveCheckoutState({ ...baseState, step: 2, productId: 'prod-xyz' });
      const loaded = loadCheckoutState();
      expect(loaded.step).toBe(2);
      expect(loaded.productId).toBe('prod-xyz');
    });

    it('returns empty object when the stored value is malformed JSON', () => {
      localStorage.setItem('checkout', 'not-valid-json{{{');
      expect(loadCheckoutState()).toEqual({});
    });
  });

  describe('clearCheckoutState', () => {
    it('removes the checkout key from localStorage', () => {
      saveCheckoutState(baseState);
      clearCheckoutState();
      expect(localStorage.getItem('checkout')).toBeNull();
    });

    it('does not throw when called on an already-empty store', () => {
      expect(() => clearCheckoutState()).not.toThrow();
    });
  });
});
