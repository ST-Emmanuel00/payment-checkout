// ─── Domain Models ────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
}

export interface DeliveryData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

// ─── Redux State Shapes ───────────────────────────────────────────────────────

export interface CheckoutState {
  step: 1 | 2 | 3 | 4 | 5;
  productId: string | null;
  customerId: string | null;
  transactionId: string | null;
  transactionResult: 'APPROVED' | 'DECLINED' | 'ERROR' | null;
  cardMeta: { lastFour: string; brand: 'VISA' | 'MASTERCARD' | null } | null;
  deliveryData: DeliveryData | null;
}

export interface ProductState {
  items: Product[];
  selected: Product | null;
  loading: boolean;
  error: string | null;
}

export interface UiState {
  loading: boolean;
  error: string | null;
}

// ─── API DTOs ─────────────────────────────────────────────────────────────────

export interface CreateCustomerDto {
  fullName: string;
  email: string;
  phone: string;
}

export interface CreateTransactionDto {
  productId: string;
  customerId: string;
  amount: number;
  deliveryAddress: {
    address: string;
    city: string;
  };
}

export interface PaymentDto {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
}

// ─── Form State (local, never persisted) ─────────────────────────────────────

export interface CardFormData {
  number: string;
  holder: string;
  expiry: string;
  cvv: string;
}

export interface PaymentFormData {
  card: CardFormData;
  delivery: DeliveryData;
}
