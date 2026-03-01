import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosError } from 'axios';
import { checkoutService } from '../../services/api.service';
import {
  setCustomer,
  setTransaction,
  setTransactionResult,
  setCardMeta,
  setDeliveryData,
  setDeliveryResult,
  setStep,
} from '../slices/checkoutSlice';
import { setLoading, setError } from '../slices/uiSlice';
import { detectCardBrand } from '../../hooks/useCardDetection';
import type { CardFormData, PaymentFormData } from '../../types';
import type { AppDispatch, RootState } from '../index';

// ─── Error helper ─────────────────────────────────────────────────────────────

type ErrorContext = 'customer' | 'transaction' | 'payment';

function friendlyApiError(err: unknown, context: ErrorContext): string {
  const axiosErr = err as AxiosError<{ message?: string | string[] }>;

  if (!axiosErr?.response) {
    return 'Sin conexión con el servidor. Verifica tu internet e intenta de nuevo.';
  }

  const status = axiosErr.response.status;
  const raw = axiosErr.response.data?.message;
  const serverMsg = Array.isArray(raw) ? raw[0] : raw;

  if (status === 400) {
    if (context === 'customer')
      return 'Verifica tu nombre completo, correo electrónico y teléfono.';
    if (context === 'transaction')
      return 'El producto ya no está disponible. Regresa e intenta con otro.';
    if (context === 'payment')
      return serverMsg || 'Los datos de la tarjeta son incorrectos. Revisa el número, fecha y CVV.';
  }

  if (status === 404) {
    if (context === 'transaction')
      return 'No encontramos tu orden. Por favor, inicia el proceso desde el principio.';
  }

  if (status >= 500) {
    return 'El servicio no está disponible en este momento. Intenta en unos minutos.';
  }

  return serverMsg || 'Ocurrió un error inesperado. Por favor, intenta de nuevo.';
}

// ─── processCheckout: Step 2 → Step 3 ────────────────────────────────────────
// Creates customer + transaction, saves card meta, advances to summary

interface ProcessCheckoutArgs {
  formData: PaymentFormData;
  productId: string;
}

export const processCheckout = createAsyncThunk<
  void,
  ProcessCheckoutArgs,
  { dispatch: AppDispatch; state: RootState; rejectValue: string }
>(
  'checkout/process',
  async ({ formData, productId }, { dispatch, rejectWithValue }) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      // 1. Persist delivery info in Redux
      dispatch(setDeliveryData(formData.delivery));

      // 2. POST /customers — upsert by email
      const customerRes = await checkoutService.createCustomer({
        fullName: formData.delivery.fullName,
        email: formData.delivery.email,
        phone: formData.delivery.phone,
      });
      const customerData = customerRes.data?.data ?? customerRes.data;
      dispatch(setCustomer(customerData.id));

      // 3. POST /transactions — only customerId + productId (spec)
      const txRes = await checkoutService.createTransaction({
        customerId: customerData.id,
        productId,
      });
      const txData = txRes.data?.data ?? txRes.data;
      dispatch(setTransaction(txData.id));

      // 4. Store card meta — last 4 digits and brand only, never full number
      const rawNumber = formData.card.number.replace(/\s/g, '');
      dispatch(
        setCardMeta({
          lastFour: rawNumber.slice(-4),
          brand: detectCardBrand(rawNumber),
        }),
      );

      dispatch(setStep(3));
    } catch (err: unknown) {
      const axiosErr = err as AxiosError;
      const context: ErrorContext =
        axiosErr?.config?.url?.includes('customers') ? 'customer' : 'transaction';
      const message = friendlyApiError(err, context);
      dispatch(setError(message));
      return rejectWithValue(message);
    } finally {
      dispatch(setLoading(false));
    }
  },
);

// ─── confirmPayment: Step 3 → Step 4 ─────────────────────────────────────────
// Pays, fetches transaction status, fetches delivery if approved

interface ConfirmPaymentArgs {
  card: CardFormData;
}

export const confirmPayment = createAsyncThunk<
  void,
  ConfirmPaymentArgs,
  { dispatch: AppDispatch; state: RootState; rejectValue: string }
>(
  'checkout/confirmPayment',
  async ({ card }, { dispatch, getState, rejectWithValue }) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    const { checkout } = getState();

    if (!checkout.transactionId) {
      const msg = 'No encontramos tu orden. Por favor, inicia el proceso desde el principio.';
      dispatch(setError(msg));
      return rejectWithValue(msg);
    }

    if (!checkout.deliveryData) {
      const msg = 'Faltan los datos de entrega. Por favor, vuelve al formulario.';
      dispatch(setError(msg));
      return rejectWithValue(msg);
    }

    // Parse "MM/YY" → expMonth, expYear
    const [expMonth = '', expYear = ''] = card.expiry.split('/');

    try {
      // 1. POST /transactions/{id}/pay
      await checkoutService.processPayment(checkout.transactionId, {
        number: card.number.replace(/\s/g, ''),
        cvc: card.cvv,
        expMonth: expMonth.trim(),
        expYear: expYear.trim(),
        cardHolder: card.holder,
        email: checkout.deliveryData.email,
        address: checkout.deliveryData.address,
        city: checkout.deliveryData.city,
      });

      // 2. GET /transactions/{id} — fetch final status
      const txRes = await checkoutService.getTransaction(checkout.transactionId);
      const txData = txRes.data?.data ?? txRes.data;
      const status: 'APPROVED' | 'DECLINED' | 'ERROR' =
        txData.status ?? txData.transactionStatus ?? 'ERROR';

      dispatch(setTransactionResult(status));

      // 3. GET /deliveries/{transactionId} — only when approved
      if (status === 'APPROVED') {
        try {
          const deliveryRes = await checkoutService.getDelivery(checkout.transactionId);
          dispatch(setDeliveryResult(deliveryRes.data?.data ?? deliveryRes.data));
        } catch {
          dispatch(setDeliveryResult(null));
        }
      }

      dispatch(setStep(4));
    } catch (err: unknown) {
      dispatch(setTransactionResult('ERROR'));
      dispatch(setStep(4));
      const message = friendlyApiError(err, 'payment');
      return rejectWithValue(message);
    } finally {
      dispatch(setLoading(false));
    }
  },
);
