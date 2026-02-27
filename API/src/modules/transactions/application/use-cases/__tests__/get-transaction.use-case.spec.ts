import { Test, TestingModule } from '@nestjs/testing';
import { GetTransactionUseCase } from '../get-transaction.use-case';
import { TRANSACTION_REPOSITORY } from '../../../domain/transaction.repository.port';
import type { TransactionRepositoryPort } from '../../../domain/transaction.repository.port';
import type { Transaction } from '../../../domain/transaction.entity';

const mockTransaction: Transaction = {
  id: 'txn-1',
  customerId: 'cust-1',
  productId: 'prod-1',
  wompiId: null,
  status: 'PENDING',
  amountInCents: 150000000,
  baseFeeCents: 300000,
  deliveryFeeCents: 800000,
  totalInCents: 151100000,
  currency: 'COP',
  reference: 'TXN-123',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('GetTransactionUseCase', () => {
  let useCase: GetTransactionUseCase;
  let transactionRepo: jest.Mocked<TransactionRepositoryPort>;

  beforeEach(async () => {
    const mockRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetTransactionUseCase,
        { provide: TRANSACTION_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    useCase = module.get(GetTransactionUseCase);
    transactionRepo = module.get(TRANSACTION_REPOSITORY);
  });

  it('should return transaction when found', async () => {
    transactionRepo.findById.mockResolvedValue(mockTransaction);
    const result = await useCase.execute('txn-1');
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toEqual(mockTransaction);
  });

  it('should return TRANSACTION_NOT_FOUND when not found', async () => {
    transactionRepo.findById.mockResolvedValue(null);
    const result = await useCase.execute('non-existent');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('TRANSACTION_NOT_FOUND');
  });
});
