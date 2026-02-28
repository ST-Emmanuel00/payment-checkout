import { createAsyncThunk } from '@reduxjs/toolkit';
import { checkoutService } from '../../services/api.service';
import {
  setCustomer,
  setTransaction,
  setTransactionResult,
  setCardMeta,
  setDeliveryData,
  setStep,
} from '../slices/checkoutSlice';
import { setLoading, setError } from '../slices/uiSlice';
import { detectCardBrand } from '../../hooks/useCardDetection';
import type { PaymentFormData } from '../../types';
import type { AppDispatch, RootState } from '../index';

interface ProcessCheckoutArgs {
  formData: PaymentFormData;
  productId: string;
  productPrice: number;
}

export const processCheckout = createAsyncThunk<
  void,
  ProcessCheckoutArgs,
  { dispatch: AppDispatch; state: RootState; rejectValue: string }
>(
  'checkout/process',
  async ({ formData, productId, productPrice }, { dispatch, rejectWithValue }) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      // 1. Save delivery data
      dispatch(setDeliveryData(formData.delivery));

      // 2. Create customer
      const customerRes = await checkoutService.createCustomer({
        fullName: formData.delivery.fullName,
        email: formData.delivery.email,
        phone: formData.delivery.phone,
      });
      const customerData = customerRes.data?.data ?? customerRes.data;
      const customerId: string = customerData.id;
      dispatch(setCustomer(customerId));

      // 3. Create transaction
      const BASE_FEE = 3_000;
      const DELIVERY_FEE = 8_000;
      const totalAmount = productPrice + BASE_FEE + DELIVERY_FEE;

      const txRes = await checkoutService.createTransaction({
        productId,
        customerId,
        amount: totalAmount,
        deliveryAddress: {
          address: formData.delivery.address,
          city: formData.delivery.city,
        },
      });
      const txData = txRes.data?.data ?? txRes.data;
      const transactionId: string = txData.id;
      dispatch(setTransaction(transactionId));

      // Save card meta (never the full number)
      const rawNumber = formData.card.number.replace(/\s/g, '');
      dispatch(
        setCardMeta({
          lastFour: rawNumber.slice(-4),
          brand: detectCardBrand(rawNumber),
        }),
      );

      // Move to summary
      dispatch(setStep(3));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Error al procesar pago';
      dispatch(setError(message));
      return rejectWithValue(message);
    } finally {
      dispatch(setLoading(false));
    }
  },
);

export const confirmPayment = createAsyncThunk<
  void,
  void,
  { dispatch: AppDispatch; state: RootState; rejectValue: string }
>(
  'checkout/confirmPayment',
  async (_, { dispatch, getState, rejectWithValue }) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    const { checkout } = getState();

    if (!checkout.transactionId) {
      return rejectWithValue('Transaction ID no encontrado');
    }

    try {
      const payRes = await checkoutService.processPayment(
        checkout.transactionId,
      );
      const payData = payRes.data?.data ?? payRes.data;
      const status: 'APPROVED' | 'DECLINED' | 'ERROR' =
        payData.status ?? payData.transactionStatus ?? 'ERROR';

      dispatch(setTransactionResult(status));
      dispatch(setStep(4));
    } catch (err: unknown) {
      dispatch(setTransactionResult('ERROR'));
      dispatch(setStep(4));
      const message =
        err instanceof Error ? err.message : 'Error al confirmar pago';
      return rejectWithValue(message);
    } finally {
      dispatch(setLoading(false));
    }
  },
);
