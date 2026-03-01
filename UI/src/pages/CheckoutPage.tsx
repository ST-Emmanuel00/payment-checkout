import { useRef } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { CardFormData } from '../types';
import Step1Product from '../components/steps/Step1Product';
import Step2PaymentForm from '../components/steps/Step2PaymentForm';
import Step3Summary from '../components/steps/Step3Summary';
import Step4Result from '../components/steps/Step4Result';
import Step5Redirect from '../components/steps/Step5Redirect';
import DeliveryPage from '../components/steps/DeliveryPage';

export default function CheckoutPage() {
  const step = useSelector((s: RootState) => s.checkout.step);
  const deliveryResult = useSelector((s: RootState) => s.checkout.deliveryResult);

  // Card data lives only in memory — never in Redux or localStorage
  const pendingCard = useRef<CardFormData | null>(null);

  if (step === 5) return <Step5Redirect />;

  // APPROVED → delivery page  |  DECLINED / ERROR → result page
  if (step === 4) {
    return deliveryResult ? <DeliveryPage /> : <Step4Result />;
  }

  return (
    <>
      <Step1Product />
      {step === 2 && (
        <Step2PaymentForm
          onCardReady={(card) => { pendingCard.current = card; }}
        />
      )}
      {step === 3 && (
        <Step3Summary cardData={pendingCard.current} />
      )}
    </>
  );
}
