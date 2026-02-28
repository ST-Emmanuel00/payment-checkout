import { useDispatch, useSelector } from 'react-redux';
import clsx from 'clsx';
import type { AppDispatch, RootState } from '../../store';
import { setStep } from '../../store/slices/checkoutSlice';

function ApprovedIcon() {
  return (
    <div className="w-16 h-16 rounded-full bg-vault-green-surface border border-vault-green/20 flex items-center justify-center mx-auto">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-8 h-8 text-vault-green"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </div>
  );
}

function DeclinedIcon() {
  return (
    <div className="w-16 h-16 rounded-full bg-vault-crimson-surface border border-vault-crimson/20 flex items-center justify-center mx-auto">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="w-8 h-8 text-vault-crimson"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </div>
  );
}

export default function Step4Result() {
  const dispatch = useDispatch<AppDispatch>();
  const result = useSelector((s: RootState) => s.checkout.transactionResult);
  const transactionId = useSelector((s: RootState) => s.checkout.transactionId);

  const isApproved = result === 'APPROVED';

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-12 sm:px-6 sm:max-w-md sm:mx-auto w-full">
      <div className="w-full bg-midnight-100 border border-vault-strong rounded-2xl shadow-vault-lg p-8 text-center space-y-5 animate-slide-up">
        {isApproved ? <ApprovedIcon /> : <DeclinedIcon />}

        <div className="space-y-2">
          <h2
            className={clsx(
              'text-lg font-semibold',
              isApproved ? 'text-vault-green' : 'text-vault-crimson',
            )}
          >
            {isApproved ? 'Pago aprobado' : result === 'DECLINED' ? 'Pago rechazado' : 'Error en el pago'}
          </h2>

          <p className="text-sm text-ivory-secondary leading-relaxed">
            {isApproved
              ? 'Tu transacción fue procesada exitosamente. Recibirás un correo con los detalles.'
              : result === 'DECLINED'
              ? 'Tu banco rechazó la transacción. Verifica los datos de tu tarjeta e intenta nuevamente.'
              : 'Ocurrió un error al procesar tu pago. Por favor intenta de nuevo.'}
          </p>
        </div>

        {isApproved && transactionId && (
          <div className="bg-midnight-200 border border-vault rounded-xl px-4 py-3">
            <p className="text-xs text-ivory-muted uppercase tracking-wider mb-1">
              ID de transacción
            </p>
            <p className="font-mono text-xs text-ivory-secondary tabular-nums break-all">
              {transactionId}
            </p>
          </div>
        )}

        <div className="pt-1 space-y-2">
          {isApproved ? (
            <button
              onClick={() => dispatch(setStep(5))}
              className="w-full py-3 rounded-xl text-sm font-semibold bg-ivory text-midnight hover:bg-ivory-secondary transition-colors active:scale-[0.98]"
            >
              Continuar
            </button>
          ) : (
            <>
              <button
                onClick={() => dispatch(setStep(2))}
                className="w-full py-3 rounded-xl text-sm font-semibold bg-ivory text-midnight hover:bg-ivory-secondary transition-colors active:scale-[0.98]"
              >
                Intentar nuevamente
              </button>
              <button
                onClick={() => dispatch(setStep(1))}
                className="w-full py-2.5 rounded-xl text-sm text-ivory-muted hover:text-ivory transition-colors"
              >
                Volver al inicio
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
