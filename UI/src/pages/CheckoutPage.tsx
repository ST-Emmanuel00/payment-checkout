import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import Step1Product from '../components/steps/Step1Product';
import Step2PaymentForm from '../components/steps/Step2PaymentForm';
import Step3Summary from '../components/steps/Step3Summary';
import Step4Result from '../components/steps/Step4Result';
import Step5Redirect from '../components/steps/Step5Redirect';

export default function CheckoutPage() {
  const step = useSelector((s: RootState) => s.checkout.step);

  // Steps 4 and 5 are full-screen replacements
  if (step === 4) return <Step4Result />;
  if (step === 5) return <Step5Redirect />;

  return (
    <>
      {/* Step 1 is always the base layer for steps 1-3 */}
      <Step1Product />
      {/* Steps 2 and 3 mount as overlays */}
      {step === 2 && <Step2PaymentForm />}
      {step === 3 && <Step3Summary />}
    </>
  );
}
