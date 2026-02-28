import { useEffect } from 'react';

interface Props {
  children: React.ReactNode;
  onClose?: () => void;
}

export default function Backdrop({ children, onClose }: Props) {
  // Lock scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center px-4 animate-fade-in"
      style={{ backgroundColor: 'rgba(10, 13, 20, 0.85)' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
