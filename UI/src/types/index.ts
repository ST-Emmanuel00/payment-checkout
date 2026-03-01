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

export interface DeliveryResult {
  id: string;
  transactionId: string;
  customerId: string;
  productId: string;
  address: string;
  city: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  customer: {
    id: string;
    email: string;
    fullName: string;
    phone: string;
  };
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
  };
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
  deliveryResult: DeliveryResult | null;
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

// ─── API DTOs (aligned with OpenAPI spec) ────────────────────────────────────

export interface CreateCustomerDto {
  fullName: string;
  email: string;
  phone?: string;
}

// POST /transactions — only customerId + productId
export interface CreateTransactionDto {
  customerId: string;
  productId: string;
}

// POST /transactions/{id}/pay
export interface PaymentDto {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
  email: string;
  address: string;
  city: string;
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
