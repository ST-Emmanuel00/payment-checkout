import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store';
import { resetCheckout } from '../../store/slices/checkoutSlice';
import { clearCheckoutState } from '../../utils/localStorage';
import { fetchProducts } from '../../store/thunks/product.thunks';

export default function Step5Redirect() {
  const dispatch = useDispatch<AppDispatch>();
  const [count, setCount] = useState(2);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount((c) => c - 1);
    }, 1000);

    const timeout = setTimeout(() => {
      clearInterval(interval);
      clearCheckoutState();
      dispatch(fetchProducts());
      dispatch(resetCheckout());
    }, 2000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [dispatch]);

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 space-y-6">
      {/* Spinner ring */}
      <div className="relative w-16 h-16">
        <svg
          className="w-16 h-16 -rotate-90"
          viewBox="0 0 64 64"
          fill="none"
        >
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="rgba(250,250,247,0.06)"
            strokeWidth="3"
          />
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="#d97706"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${(2 - count) * 87.96} 175.93`}
            style={{ transition: 'stroke-dasharray 1s linear' }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-mono text-lg font-medium text-ivory tabular-nums">
          {count}
        </span>
      </div>

      <div className="text-center space-y-1">
        <p className="text-sm font-medium text-ivory">Redirigiendo…</p>
        <p className="text-xs text-ivory-muted">
          Volviendo a la tienda en {count} {count === 1 ? 'segundo' : 'segundos'}
        </p>
      </div>
    </div>
  );
}
