import { useState } from 'react';
import { useDispatch } from 'react-redux';
import clsx from 'clsx';
import type { AppDispatch } from '../../store';
import { setStep } from '../../store/slices/checkoutSlice';
import { processCheckout } from '../../store/thunks/checkout.thunks';
import { useCheckout } from '../../hooks/useCheckout';
import { isValidLuhn } from '../../utils/luhn';
import Modal from '../ui/Modal';
import CreditCardInput from '../ui/CreditCardInput';
import LoadingSpinner from '../ui/LoadingSpinner';
import type { CardFormData, DeliveryData } from '../../types';

// ─── Delivery field ───────────────────────────────────────────────────────────

interface DeliveryFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

function DeliveryField({ label, error, ...props }: DeliveryFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-ivory-muted uppercase tracking-wider">
        {label}
      </label>
      <input
        className={clsx(
          'w-full px-3 py-2.5 bg-midnight-200 border rounded-xl text-sm text-ivory',
          'placeholder-ivory-faint font-sans',
          'focus:outline-none focus:ring-2 focus:ring-vault-gold/30 focus:border-vault-gold/40',
          'transition-colors',
          error
            ? 'border-vault-crimson/50'
            : 'border-vault-strong hover:border-vault-stronger',
        )}
        {...props}
      />
      {error && <p className="text-vault-crimson text-xs mt-0.5">{error}</p>}
    </div>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionTitle({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="w-6 h-6 rounded-md bg-midnight-200 border border-vault flex items-center justify-center text-ivory-muted">
        {icon}
      </div>
      <span className="text-xs font-semibold uppercase tracking-widest text-ivory-muted">
        {label}
      </span>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const emptyCard: CardFormData = { number: '', holder: '', expiry: '', cvv: '' };
const emptyDelivery: DeliveryData = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
};

interface Props {
  onCardReady: (card: CardFormData) => void;
}

export default function Step2PaymentForm({ onCardReady }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const { product, ui } = useCheckout();

  const [card, setCard] = useState<CardFormData>(emptyCard);
  const [delivery, setDelivery] = useState<DeliveryData>(emptyDelivery);
  const [cardErrors, setCardErrors] = useState<Partial<Record<keyof CardFormData, string>>>({});
  const [deliveryErrors, setDeliveryErrors] = useState<Partial<Record<keyof DeliveryData, string>>>({});

  const setDeliveryField =
    (field: keyof DeliveryData) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setDelivery((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = (): boolean => {
    const cErr: typeof cardErrors = {};
    const dErr: typeof deliveryErrors = {};

    const rawNumber = card.number.replace(/\s/g, '');
    if (!rawNumber) cErr.number = 'Requerido';
    else if (!isValidLuhn(rawNumber)) cErr.number = 'Número inválido (Luhn)';

    if (!card.holder.trim()) cErr.holder = 'Requerido';

    const [m, y] = card.expiry.split('/');
    if (!m || !y || m.length < 2 || y.length < 2) cErr.expiry = 'Formato MM/AA';
    else {
      const now = new Date();
      const exp = new Date(2000 + parseInt(y), parseInt(m) - 1);
      if (exp < now) cErr.expiry = 'Tarjeta vencida';
    }

    if (!card.cvv || card.cvv.length < 3) cErr.cvv = 'Requerido';

    if (!delivery.fullName.trim()) dErr.fullName = 'Requerido';
    if (!delivery.email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(delivery.email))
      dErr.email = 'Email inválido';
    if (!delivery.phone.trim()) dErr.phone = 'Requerido';
    if (!delivery.address.trim()) dErr.address = 'Requerido';
    if (!delivery.city.trim()) dErr.city = 'Requerido';

    setCardErrors(cErr);
    setDeliveryErrors(dErr);
    return Object.keys(cErr).length === 0 && Object.keys(dErr).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !product) return;

    onCardReady(card);
    dispatch(
      processCheckout({
        formData: { card, delivery },
        productId: product.id,
      }),
    );
  };

  return (
    <Modal title="Datos de pago" onClose={() => dispatch(setStep(1))}>
      <form onSubmit={handleSubmit} noValidate>
        {/* Card section */}
        <div className="px-6 pt-5 pb-4 border-b border-vault">
          <SectionTitle
            label="Tarjeta"
            icon={
              <svg viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
                <rect x="1" y="1" width="12" height="8" rx="1" />
                <path d="M1 4h12" />
              </svg>
            }
          />
          <CreditCardInput value={card} onChange={setCard} errors={cardErrors} />
        </div>

        {/* Delivery section */}
        <div className="px-6 pt-5 pb-4">
          <SectionTitle
            label="Entrega"
            icon={
              <svg viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
                <path d="M7 11s-5-3.5-5-7a5 5 0 0 1 10 0c0 3.5-5 7-5 7z" />
                <circle cx="7" cy="4" r="1.5" />
              </svg>
            }
          />
          <div className="space-y-3">
            <DeliveryField
              label="Nombre completo"
              placeholder="Ana García"
              value={delivery.fullName}
              onChange={setDeliveryField('fullName')}
              error={deliveryErrors.fullName}
              autoComplete="name"
            />
            <DeliveryField
              label="Email"
              placeholder="ana@email.com"
              value={delivery.email}
              onChange={setDeliveryField('email')}
              type="email"
              error={deliveryErrors.email}
              autoComplete="email"
            />
            <DeliveryField
              label="Teléfono"
              placeholder="+57 300 000 0000"
              value={delivery.phone}
              onChange={setDeliveryField('phone')}
              type="tel"
              error={deliveryErrors.phone}
              autoComplete="tel"
            />
            <DeliveryField
              label="Dirección"
              placeholder="Calle 123 # 45-67"
              value={delivery.address}
              onChange={setDeliveryField('address')}
              error={deliveryErrors.address}
              autoComplete="street-address"
            />
            <DeliveryField
              label="Ciudad"
              placeholder="Bogotá"
              value={delivery.city}
              onChange={setDeliveryField('city')}
              error={deliveryErrors.city}
              autoComplete="address-level2"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="px-6 pb-6">
          {ui.error && (
            <p className="text-vault-crimson text-xs mb-3 text-center">
              {ui.error}
            </p>
          )}
          <button
            type="submit"
            disabled={ui.loading}
            className={clsx(
              'w-full py-3.5 rounded-xl text-sm font-semibold transition-all duration-150',
              'flex items-center justify-center gap-2',
              ui.loading
                ? 'bg-midnight-200 text-ivory-faint cursor-not-allowed'
                : 'bg-ivory text-midnight hover:bg-ivory-secondary active:scale-[0.98]',
            )}
          >
            {ui.loading ? (
              <>
                <LoadingSpinner size="sm" />
                Procesando…
              </>
            ) : (
              'Revisar pedido'
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
