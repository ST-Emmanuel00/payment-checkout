import { useEffect } from 'react';

interface Props {
  children: React.ReactNode;
  onClose?: () => void;
  title?: string;
}

export default function Modal({ children, onClose, title }: Props) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center animate-fade-in"
      style={{ backgroundColor: 'rgba(10, 13, 20, 0.85)' }}
      onClick={onClose}
    >
      <div
        className={[
          'w-full bg-midnight-100 border border-vault-strong rounded-t-2xl sm:rounded-2xl',
          'shadow-vault-lg max-h-[92dvh] flex flex-col sm:max-w-lg animate-slide-up',
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-vault shrink-0">
            <h2 className="text-base font-semibold text-ivory tracking-tight">
              {title}
            </h2>
            {onClose && (
              <button
                onClick={onClose}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-ivory-muted hover:text-ivory hover:bg-midnight-200 transition-colors"
                aria-label="Cerrar"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="w-4 h-4"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 3l10 10M13 3L3 13" />
                </svg>
              </button>
            )}
          </div>
        )}
        <div className="overflow-y-auto scrollbar-vault flex-1">{children}</div>
      </div>
    </div>
  );
}
