import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import clsx from 'clsx';
import type { AppDispatch, RootState } from '../../store';
import { setStep, setProduct } from '../../store/slices/checkoutSlice';
import { selectProduct } from '../../store/slices/productSlice';
import { fetchProducts } from '../../store/thunks/product.thunks';
import { formatCOP, BASE_FEE, DELIVERY_FEE } from '../../utils/formatCurrency';
import type { Product } from '../../types';
import StockBadge from '../ui/StockBadge';

// ─── Product Card ─────────────────────────────────────────────────────────────

function ProductCard({
  product,
  onSelect,
}: {
  product: Product;
  onSelect: (p: Product) => void;
}) {
  const available = product.stock > 0;

  return (
    <button
      onClick={() => available && onSelect(product)}
      disabled={!available}
      className={clsx(
        'w-full text-left flex items-center gap-4 p-4 rounded-2xl border transition-all duration-150',
        'bg-midnight-100',
        available
          ? 'border-vault-strong hover:border-vault-gold/40 hover:bg-midnight-200 active:scale-[0.99] cursor-pointer'
          : 'border-vault opacity-50 cursor-not-allowed',
      )}
    >
      {/* Image */}
      <div
        className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-vault"
        style={{ background: 'linear-gradient(135deg, #1a2332 0%, #243042 100%)' }}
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
              className="w-8 h-8 text-ivory-faint"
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

      {/* Info */}
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-ivory leading-tight line-clamp-1">
            {product.name}
          </p>
          <StockBadge stock={product.stock} />
        </div>

        {product.description && (
          <p className="text-xs text-ivory-muted leading-relaxed line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-baseline gap-1">
          <span className="font-mono text-sm font-semibold text-ivory tabular-nums">
            {formatCOP(product.price)}
          </span>
          <span className="text-xs text-ivory-faint">COP</span>
        </div>
      </div>

      {/* Arrow */}
      {available && (
        <svg
          viewBox="0 0 16 16"
          className="w-4 h-4 text-ivory-faint shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function CardSkeleton() {
  return (
    <div className="w-full flex items-center gap-4 p-4 rounded-2xl border border-vault bg-midnight-100 animate-pulse">
      <div className="w-20 h-20 rounded-xl bg-midnight-200 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 bg-midnight-200 rounded-md w-3/4" />
        <div className="h-3 bg-midnight-200 rounded-md w-full" />
        <div className="h-3 bg-midnight-200 rounded-md w-1/2" />
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function Step1Product() {
  const dispatch = useDispatch<AppDispatch>();
  const items = useSelector((s: RootState) => s.product.items);
  const loading = useSelector((s: RootState) => s.product.loading);
  const error = useSelector((s: RootState) => s.product.error);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const handleSelect = (product: Product) => {
    dispatch(selectProduct(product));
    dispatch(setProduct(product.id));
    dispatch(setStep(2));
  };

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
          <span className="text-sm font-medium text-ivory-secondary">Vault Pay</span>
        </div>
        <span className="text-xs text-ivory-faint font-mono">SSL seguro</span>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 py-6 sm:px-6 sm:max-w-lg sm:mx-auto w-full">
        {/* Title */}
        <div className="mb-5">
          <h1 className="text-base font-semibold text-ivory">Elige tu producto</h1>
          <p className="text-xs text-ivory-muted mt-0.5">
            + base fee {formatCOP(BASE_FEE)} · envío {formatCOP(DELIVERY_FEE)}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-vault-crimson/10 border border-vault-crimson/20 flex items-center justify-between gap-3">
            <p className="text-xs text-vault-crimson">{error}</p>
            <button
              onClick={() => dispatch(fetchProducts())}
              className="text-xs text-vault-crimson underline hover:opacity-80 shrink-0"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* List */}
        <div className="space-y-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
            : items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={handleSelect}
                />
              ))}

          {!loading && !error && items.length === 0 && (
            <div className="text-center py-16">
              <p className="text-sm text-ivory-muted">No hay productos disponibles.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
