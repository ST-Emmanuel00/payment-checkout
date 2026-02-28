export const formatCOP = (amount: number): string =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

export const BASE_FEE = 3_000;
export const DELIVERY_FEE = 8_000;

export const calculateTotal = (productPrice: number): number =>
  productPrice + BASE_FEE + DELIVERY_FEE;
