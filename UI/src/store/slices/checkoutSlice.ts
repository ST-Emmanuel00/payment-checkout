import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CheckoutState, DeliveryData, DeliveryResult } from '../../types';

export const initialCheckoutState: CheckoutState = {
  step: 1,
  productId: null,
  customerId: null,
  transactionId: null,
  transactionResult: null,
  cardMeta: null,
  deliveryData: null,
  deliveryResult: null,
};

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState: initialCheckoutState,
  reducers: {
    setStep(state, action: PayloadAction<CheckoutState['step']>) {
      state.step = action.payload;
    },
    setProduct(state, action: PayloadAction<string>) {
      state.productId = action.payload;
    },
    setCustomer(state, action: PayloadAction<string>) {
      state.customerId = action.payload;
    },
    setTransaction(state, action: PayloadAction<string>) {
      state.transactionId = action.payload;
    },
    setTransactionResult(
      state,
      action: PayloadAction<CheckoutState['transactionResult']>,
    ) {
      state.transactionResult = action.payload;
    },
    setCardMeta(
      state,
      action: PayloadAction<CheckoutState['cardMeta']>,
    ) {
      state.cardMeta = action.payload;
    },
    setDeliveryData(state, action: PayloadAction<DeliveryData>) {
      state.deliveryData = action.payload;
    },
    setDeliveryResult(state, action: PayloadAction<DeliveryResult | null>) {
      state.deliveryResult = action.payload;
    },
    resetCheckout() {
      return initialCheckoutState;
    },
  },
});

export const {
  setStep,
  setProduct,
  setCustomer,
  setTransaction,
  setTransactionResult,
  setCardMeta,
  setDeliveryData,
  setDeliveryResult,
  resetCheckout,
} = checkoutSlice.actions;

export default checkoutSlice.reducer;
