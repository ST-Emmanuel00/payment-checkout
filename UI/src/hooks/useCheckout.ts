import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { setStep, resetCheckout } from '../store/slices/checkoutSlice';
import type { CheckoutState } from '../types';

export const useCheckout = () => {
  const dispatch = useDispatch<AppDispatch>();
  const checkout = useSelector((s: RootState) => s.checkout);
  const product = useSelector((s: RootState) => s.product.selected);
  const ui = useSelector((s: RootState) => s.ui);

  const goToStep = (step: CheckoutState['step']) => dispatch(setStep(step));
  const reset = () => dispatch(resetCheckout());

  return { checkout, product, ui, goToStep, reset };
};
