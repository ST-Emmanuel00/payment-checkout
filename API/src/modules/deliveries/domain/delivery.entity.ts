export type DeliveryStatus = 'PENDING' | 'SHIPPED' | 'DELIVERED';

export interface DeliveryCustomer {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
}

export interface DeliveryProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  stock: number;
}

export interface DeliveryTransaction {
  id: string;
  reference: string;
  status: string;
  amountInCents: number;
  baseFeeCents: number;
  deliveryFeeCents: number;
  totalInCents: number;
  currency: string;
  wompiId: string | null;
}

export interface Delivery {
  id: string;
  transactionId: string;
  customerId: string;
  productId: string;
  address: string;
  city: string;
  status: DeliveryStatus;
  createdAt: Date;
  updatedAt: Date;
  customer?: DeliveryCustomer;
  product?: DeliveryProduct;
  transaction?: DeliveryTransaction;
}
