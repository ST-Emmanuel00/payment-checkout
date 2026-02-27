import { Test, TestingModule } from '@nestjs/testing';
import { CreateTransactionUseCase } from '../create-transaction.use-case';
import { TRANSACTION_REPOSITORY } from '../../../domain/transaction.repository.port';
import type { TransactionRepositoryPort } from '../../../domain/transaction.repository.port';
import { PRODUCT_REPOSITORY } from '../../../../products/domain/product.repository.port';
import type { ProductRepositoryPort } from '../../../../products/domain/product.repository.port';
import type { Transaction } from '../../../domain/transaction.entity';
import type { Product } from '../../../../products/domain/product.entity';
import { CreateTransactionDto } from '../../dto/create-transaction.dto';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from '../../../../../shared/constants/fees';

const mockProduct: Product = {
  id: 'prod-1',
  name: 'Laptop',
  description: 'Gaming laptop',
  price: 150000000,
  imageUrl: null,
  stock: 5,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockTransaction: Transaction = {
  id: 'txn-1',
  customerId: 'cust-1',
  productId: 'prod-1',
  wompiId: null,
  status: 'PENDING',
  amountInCents: 150000000,
  baseFeeCents: BASE_FEE_CENTS,
  deliveryFeeCents: DELIVERY_FEE_CENTS,
  totalInCents: 150000000 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS,
  currency: 'COP',
  reference: 'TXN-123',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('CreateTransactionUseCase', () => {
  let useCase: CreateTransactionUseCase;
  let transactionRepo: jest.Mocked<TransactionRepositoryPort>;
  let productRepo: jest.Mocked<ProductRepositoryPort>;

  beforeEach(async () => {
    const mockTxnRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
    };
    const mockProdRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateTransactionUseCase,
        { provide: TRANSACTION_REPOSITORY, useValue: mockTxnRepo },
        { provide: PRODUCT_REPOSITORY, useValue: mockProdRepo },
      ],
    }).compile();

    useCase = module.get(CreateTransactionUseCase);
    transactionRepo = module.get(TRANSACTION_REPOSITORY);
    productRepo = module.get(PRODUCT_REPOSITORY);
  });

  it('should create a PENDING transaction', async () => {
    productRepo.findById.mockResolvedValue(mockProduct);
    transactionRepo.create.mockResolvedValue(mockTransaction);

    const dto: CreateTransactionDto = { customerId: 'cust-1', productId: 'prod-1' };
    const result = await useCase.execute(dto);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('PENDING');
      expect(result.data.amountInCents).toBe(150000000);
    }
  });

  it('should fail when product not found', async () => {
    productRepo.findById.mockResolvedValue(null);

    const dto: CreateTransactionDto = { customerId: 'cust-1', productId: 'non-existent' };
    const result = await useCase.execute(dto);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('PRODUCT_NOT_FOUND');
  });

  it('should fail when product is out of stock', async () => {
    productRepo.findById.mockResolvedValue({ ...mockProduct, stock: 0 });

    const dto: CreateTransactionDto = { customerId: 'cust-1', productId: 'prod-1' };
    const result = await useCase.execute(dto);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('OUT_OF_STOCK');
  });

  it('should calculate total correctly', async () => {
    productRepo.findById.mockResolvedValue(mockProduct);
    transactionRepo.create.mockResolvedValue(mockTransaction);

    const dto: CreateTransactionDto = { customerId: 'cust-1', productId: 'prod-1' };
    await useCase.execute(dto);

    expect(transactionRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        amountInCents: 150000000,
        baseFeeCents: BASE_FEE_CENTS,
        deliveryFeeCents: DELIVERY_FEE_CENTS,
        totalInCents: 150000000 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS,
      }),
    );
  });
});
