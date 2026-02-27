export type TransactionStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';

export interface Transaction {
  id: string;
  customerId: string;
  productId: string;
  wompiId: string | null;
  status: TransactionStatus;
  amountInCents: number;
  baseFeeCents: number;
  deliveryFeeCents: number;
  totalInCents: number;
  currency: string;
  reference: string;
  createdAt: Date;
  updatedAt: Date;
}
