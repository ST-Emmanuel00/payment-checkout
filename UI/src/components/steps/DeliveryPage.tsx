import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { setStep } from '../../store/slices/checkoutSlice';
import { formatCOP } from '../../utils/formatCurrency';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-ivory-muted uppercase tracking-wider">{label}</span>
      <span className="text-sm text-ivory">{value}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-midnight-200 border border-vault rounded-xl px-4 py-4 space-y-3">
      <p className="text-xs font-semibold text-ivory-muted uppercase tracking-widest">{title}</p>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

export default function DeliveryPage() {
  const dispatch = useDispatch<AppDispatch>();
  const delivery = useSelector((s: RootState) => s.checkout.deliveryResult);

  if (!delivery) return null;

  const createdAt = new Date(delivery.createdAt).toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-10 sm:px-6 sm:max-w-md sm:mx-auto w-full">
      <div className="w-full space-y-4 animate-slide-up">

        {/* Header */}
        <div className="text-center space-y-1 pb-2">
          <div className="w-12 h-12 rounded-full bg-vault-green-surface border border-vault-green/20 flex items-center justify-center mx-auto mb-3">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-vault-green">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold text-ivory">Entrega confirmada</h1>
          <p className="text-xs text-ivory-muted">Tu pedido ha sido registrado exitosamente</p>
        </div>

        {/* Product */}
        <Section title="Producto">
          <div className="flex items-center gap-3">
            {delivery.product.imageUrl ? (
              <img
                src={delivery.product.imageUrl}
                alt={delivery.product.name}
                className="w-14 h-14 rounded-xl object-cover border border-vault shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-midnight-100 border border-vault shrink-0" />
            )}
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-medium text-ivory truncate">{delivery.product.name}</p>
              <p className="text-xs text-ivory-secondary leading-relaxed line-clamp-2">
                {delivery.product.description}
              </p>
              <p className="font-mono text-sm font-semibold text-ivory tabular-nums">
                {formatCOP(delivery.product.price)}
              </p>
            </div>
          </div>
        </Section>

        {/* Customer */}
        <Section title="Cliente">
          <InfoRow label="Nombre" value={delivery.customer.fullName} />
          <InfoRow label="Correo" value={delivery.customer.email} />
          <InfoRow label="Teléfono" value={delivery.customer.phone} />
        </Section>

        {/* Delivery */}
        <Section title="Envío">
          <InfoRow label="Dirección" value={delivery.address} />
          <InfoRow label="Ciudad" value={delivery.city} />
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ivory-muted uppercase tracking-wider">Estado</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-vault-gold" />
              <span className="text-sm font-medium text-vault-gold">{delivery.status}</span>
            </span>
          </div>
          <InfoRow label="Fecha" value={createdAt} />
        </Section>

        {/* IDs */}
        <div className="bg-midnight-200 border border-vault rounded-xl px-4 py-3 space-y-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ivory-muted uppercase tracking-wider">ID de entrega</span>
            <span className="font-mono text-xs text-ivory-secondary break-all">{delivery.id}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ivory-muted uppercase tracking-wider">ID de transacción</span>
            <span className="font-mono text-xs text-ivory-secondary break-all">{delivery.transactionId}</span>
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={() => dispatch(setStep(5))}
          className="w-full py-3.5 rounded-xl text-sm font-semibold bg-ivory text-midnight hover:bg-ivory-secondary transition-colors active:scale-[0.98]"
        >
          Finalizar
        </button>

      </div>
    </div>
  );
}
