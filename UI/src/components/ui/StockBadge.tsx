import clsx from 'clsx';

interface Props {
  stock: number;
}

export default function StockBadge({ stock }: Props) {
  const inStock = stock > 0;
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
        inStock
          ? 'bg-vault-green-surface text-vault-green border border-vault-green/20'
          : 'bg-vault-crimson-surface text-vault-crimson border border-vault-crimson/20',
      )}
    >
      <span
        className={clsx(
          'w-1.5 h-1.5 rounded-full',
          inStock ? 'bg-vault-green' : 'bg-vault-crimson',
        )}
      />
      {inStock ? `${stock} en stock` : 'Agotado'}
    </span>
  );
}
