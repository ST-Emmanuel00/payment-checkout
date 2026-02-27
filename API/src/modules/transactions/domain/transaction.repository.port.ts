import { Transaction, TransactionStatus } from './transaction.entity';

export interface CreateTransactionData {
  customerId: string;
  productId: string;
  amountInCents: number;
  baseFeeCents: number;
  deliveryFeeCents: number;
  totalInCents: number;
  reference: string;
  currency?: string;
}

export interface UpdateTransactionData {
  wompiId?: string;
  status?: TransactionStatus;
}

export interface TransactionRepositoryPort {
  create(data: CreateTransactionData): Promise<Transaction>;
  findById(id: string): Promise<Transaction | null>;
  update(id: string, data: UpdateTransactionData): Promise<Transaction>;
}

export const TRANSACTION_REPOSITORY = 'TRANSACTION_REPOSITORY';
