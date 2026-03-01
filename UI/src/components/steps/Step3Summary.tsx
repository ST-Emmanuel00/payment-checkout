import { useDispatch, useSelector } from 'react-redux';
import clsx from 'clsx';
import type { AppDispatch, RootState } from '../../store';
import { setStep } from '../../store/slices/checkoutSlice';
import { confirmPayment } from '../../store/thunks/checkout.thunks';
import { useCheckout } from '../../hooks/useCheckout';
import type { CardFormData } from '../../types';
import {
  formatCOP,
  BASE_FEE,
  DELIVERY_FEE,
  calculateTotal,
} from '../../utils/formatCurrency';
import Backdrop from '../ui/Backdrop';
import LoadingSpinner from '../ui/LoadingSpinner';

function LineItem({
  label,
  amount,
  bold,
}: {
  label: string;
  amount: number;
  bold?: boolean;
}) {
  return (
    <div
      className={clsx(
        'flex items-baseline justify-between',
        bold ? 'text-ivory' : 'text-ivory-secondary',
      )}
    >
      <span className={clsx('text-sm', bold && 'font-semibold')}>{label}</span>
      <span
        className={clsx(
          'font-mono tabular-nums text-sm',
          bold && 'text-base font-semibold',
        )}
      >
        {formatCOP(amount)}
      </span>
    </div>
  );
}

interface Props {
  cardData: CardFormData | null;
}

export default function Step3Summary({ cardData }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const { product, checkout, ui } = useCheckout();
  const cardMeta = useSelector((s: RootState) => s.checkout.cardMeta);

  if (!product) return null;

  const total = calculateTotal(product.price);

  return (
    <Backdrop>
      <div className="bg-midnight-100 rounded-2xl border border-vault-strong shadow-vault-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-vault">
          <p className="text-xs text-ivory-muted uppercase tracking-widest font-medium mb-1">
            Resumen del pedido
          </p>
          <h2 className="text-base font-semibold text-ivory">{product.name}</h2>
        </div>

        {/* Line items */}
        <div className="px-6 py-4 space-y-3">
          <LineItem label="Producto" amount={product.price} />
          <LineItem label="Base fee" amount={BASE_FEE} />
          <LineItem label="Envío" amount={DELIVERY_FEE} />

          <div className="border-t border-vault pt-3">
            <LineItem label="Total" amount={total} bold />
          </div>
        </div>

        {/* Card & delivery hint */}
        {cardMeta && (
          <div className="px-6 pb-4 flex items-center gap-2">
            <div className="w-7 h-5 rounded bg-midnight-200 border border-vault flex items-center justify-center">
              <svg
                viewBox="0 0 14 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="w-3 h-3 text-ivory-muted"
              >
                <rect x="1" y="1" width="12" height="8" rx="1" />
                <path d="M1 4h12" />
              </svg>
            </div>
            <span className="text-xs text-ivory-muted font-mono">
              {cardMeta.brand ?? 'CARD'} •••• {cardMeta.lastFour}
            </span>
          </div>
        )}

        {/* Delivery hint */}
        {checkout.deliveryData && (
          <div className="px-6 pb-5 flex items-start gap-2">
            <svg
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="w-3.5 h-3.5 text-ivory-muted mt-0.5 shrink-0"
            >
              <path d="M7 13s-5-3.5-5-7a5 5 0 0 1 10 0c0 3.5-5 7-5 7z" />
              <circle cx="7" cy="6" r="1.5" />
            </svg>
            <span className="text-xs text-ivory-muted leading-relaxed">
              {checkout.deliveryData.address}, {checkout.deliveryData.city}
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="px-6 pb-6 space-y-2">
          {ui.error && (
            <p className="text-vault-crimson text-xs text-center mb-2">
              {ui.error}
            </p>
          )}
          <button
            onClick={() => cardData && dispatch(confirmPayment({ card: cardData }))}
            disabled={ui.loading || !cardData}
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
                Procesando pago…
              </>
            ) : (
              `Confirmar pago — ${formatCOP(total)}`
            )}
          </button>

          <button
            onClick={() => dispatch(setStep(2))}
            disabled={ui.loading}
            className="w-full py-2.5 rounded-xl text-sm text-ivory-muted hover:text-ivory transition-colors"
          >
            Volver y editar
          </button>
        </div>
      </div>
    </Backdrop>
  );
}
