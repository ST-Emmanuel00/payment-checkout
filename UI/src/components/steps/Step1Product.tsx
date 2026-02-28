import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import clsx from 'clsx';
import type { AppDispatch, RootState } from '../../store';
import { setStep, setProduct } from '../../store/slices/checkoutSlice';
import { fetchProducts } from '../../store/thunks/product.thunks';
import { formatCOP } from '../../utils/formatCurrency';
import StockBadge from '../ui/StockBadge';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function Step1Product() {
  const dispatch = useDispatch<AppDispatch>();
  const product = useSelector((s: RootState) => s.product.selected);
  const loading = useSelector((s: RootState) => s.product.loading);
  const error = useSelector((s: RootState) => s.product.error);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const handlePay = () => {
    if (!product) return;
    dispatch(setProduct(product.id));
    dispatch(setStep(2));
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-dvh flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <p className="text-vault-crimson text-sm">
            {error ?? 'Producto no encontrado'}
          </p>
          <button
            onClick={() => dispatch(fetchProducts())}
            className="text-ivory-muted text-sm underline hover:text-ivory transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4 sm:px-6 border-b border-vault shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-vault-gold/10 border border-vault-gold/20 flex items-center justify-center">
            <svg
              viewBox="0 0 16 16"
              className="w-3.5 h-3.5 text-vault-gold"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="2" y="6" width="12" height="8" rx="1.5" />
              <path d="M5 6V4a3 3 0 0 1 6 0v2" />
            </svg>
          </div>
          <span className="text-sm font-medium text-ivory-secondary">
            Vault Pay
          </span>
        </div>
        <span className="text-xs text-ivory-faint font-mono">SSL seguro</span>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-6 sm:max-w-md sm:mx-auto w-full">
        {/* Product image */}
        <div
          className="w-full aspect-square max-w-[280px] rounded-2xl overflow-hidden mb-6 border border-vault-strong"
          style={{
            background: 'linear-gradient(135deg, #1a2332 0%, #243042 100%)',
          }}
        >
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg
                viewBox="0 0 48 48"
                className="w-16 h-16 text-ivory-faint"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="8" y="8" width="32" height="32" rx="4" />
                <circle cx="18" cy="18" r="3" />
                <path d="M8 32l10-10 8 8 4-4 10 10" />
              </svg>
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="w-full space-y-3 mb-6">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-semibold text-ivory leading-tight">
              {product.name}
            </h1>
            <StockBadge stock={product.stock} />
          </div>

          {product.description && (
            <p className="text-sm text-ivory-secondary leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="flex items-baseline gap-1.5 pt-1">
            <span className="font-mono text-2xl font-semibold text-ivory tabular-nums">
              {formatCOP(product.price)}
            </span>
            <span className="text-xs text-ivory-muted">COP</span>
          </div>

          <p className="text-xs text-ivory-faint">
            + base fee {formatCOP(3_000)} · envío {formatCOP(8_000)}
          </p>
        </div>

        {/* CTA */}
        <button
          onClick={handlePay}
          disabled={product.stock === 0}
          className={clsx(
            'w-full py-3.5 rounded-xl text-sm font-semibold transition-all duration-150',
            'flex items-center justify-center gap-2',
            product.stock > 0
              ? 'bg-ivory text-midnight hover:bg-ivory-secondary active:scale-[0.98]'
              : 'bg-midnight-200 text-ivory-faint cursor-not-allowed border border-vault',
          )}
        >
          {product.stock > 0 ? (
            <>
              <svg
                viewBox="0 0 16 16"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="2" y="6" width="12" height="8" rx="1.5" />
                <path d="M5 6V4a3 3 0 0 1 6 0v2" />
              </svg>
              Pagar con tarjeta
            </>
          ) : (
            'Sin stock disponible'
          )}
        </button>
      </main>
    </div>
  );
}
