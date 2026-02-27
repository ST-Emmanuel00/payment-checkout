import { Test, TestingModule } from '@nestjs/testing';
import { PayTransactionUseCase } from '../pay-transaction.use-case';
import { TRANSACTION_REPOSITORY } from '../../../domain/transaction.repository.port';
import type { TransactionRepositoryPort } from '../../../domain/transaction.repository.port';
import { PRODUCT_REPOSITORY } from '../../../../products/domain/product.repository.port';
import type { ProductRepositoryPort } from '../../../../products/domain/product.repository.port';
import { DELIVERY_REPOSITORY } from '../../../../deliveries/domain/delivery.repository.port';
import type { DeliveryRepositoryPort } from '../../../../deliveries/domain/delivery.repository.port';
import { CUSTOMER_REPOSITORY } from '../../../../customers/domain/customer.repository.port';
import type { CustomerRepositoryPort } from '../../../../customers/domain/customer.repository.port';
import { WompiService } from '../../../infrastructure/services/wompi.service';
import type { Transaction } from '../../../domain/transaction.entity';
import { PayTransactionDto } from '../../dto/pay-transaction.dto';
import { AppError } from '../../../../../shared/errors/app.error';

const pendingTransaction: Transaction = {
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

const payDto: PayTransactionDto = {
  number: '4242424242424242',
  cvc: '123',
  expMonth: '12',
  expYear: '29',
  cardHolder: 'Test User',
  email: 'test@example.com',
  address: 'Calle 123 #45-67',
  city: 'Bogotá',
};

describe('PayTransactionUseCase', () => {
  let useCase: PayTransactionUseCase;
  let transactionRepo: jest.Mocked<TransactionRepositoryPort>;
  let productRepo: jest.Mocked<ProductRepositoryPort>;
  let deliveryRepo: jest.Mocked<DeliveryRepositoryPort>;
  let wompiService: jest.Mocked<WompiService>;

  beforeEach(async () => {
    const mockTxnRepo = { create: jest.fn(), findById: jest.fn(), update: jest.fn() };
    const mockProdRepo = { findAll: jest.fn(), findById: jest.fn(), decrementStock: jest.fn() };
    const mockDeliveryRepo = { create: jest.fn(), findByTransactionId: jest.fn() };
    const mockCustomerRepo = { upsertByEmail: jest.fn(), findById: jest.fn() };
    const mockWompi = { processPayment: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PayTransactionUseCase,
        { provide: TRANSACTION_REPOSITORY, useValue: mockTxnRepo },
        { provide: PRODUCT_REPOSITORY, useValue: mockProdRepo },
        { provide: DELIVERY_REPOSITORY, useValue: mockDeliveryRepo },
        { provide: CUSTOMER_REPOSITORY, useValue: mockCustomerRepo },
        { provide: WompiService, useValue: mockWompi },
      ],
    }).compile();

    useCase = module.get(PayTransactionUseCase);
    transactionRepo = module.get(TRANSACTION_REPOSITORY);
    productRepo = module.get(PRODUCT_REPOSITORY);
    deliveryRepo = module.get(DELIVERY_REPOSITORY);
    wompiService = module.get(WompiService);
  });

  it('should process approved payment and create delivery', async () => {
    const approved: Transaction = { ...pendingTransaction, status: 'APPROVED', wompiId: 'wompi-123' };
    transactionRepo.findById.mockResolvedValue(pendingTransaction);
    transactionRepo.update.mockResolvedValue(approved);
    wompiService.processPayment.mockResolvedValue({ success: true, data: { wompiId: 'wompi-123', status: 'APPROVED' } });
    productRepo.decrementStock.mockResolvedValue(undefined);
    deliveryRepo.create.mockResolvedValue({
      id: 'del-1',
      transactionId: 'txn-1',
      customerId: 'cust-1',
      productId: 'prod-1',
      address: 'Calle 123 #45-67',
      city: 'Bogotá',
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await useCase.execute('txn-1', payDto);

    expect(result.success).toBe(true);
    expect(productRepo.decrementStock).toHaveBeenCalledWith('prod-1');
    expect(deliveryRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ transactionId: 'txn-1', address: 'Calle 123 #45-67' }),
    );
  });

  it('should process declined payment without creating delivery', async () => {
    const declined: Transaction = { ...pendingTransaction, status: 'DECLINED', wompiId: 'wompi-456' };
    transactionRepo.findById.mockResolvedValue(pendingTransaction);
    transactionRepo.update.mockResolvedValue(declined);
    wompiService.processPayment.mockResolvedValue({ success: true, data: { wompiId: 'wompi-456', status: 'DECLINED' } });

    const result = await useCase.execute('txn-1', payDto);

    expect(result.success).toBe(true);
    expect(productRepo.decrementStock).not.toHaveBeenCalled();
    expect(deliveryRepo.create).not.toHaveBeenCalled();
  });

  it('should fail when transaction not found', async () => {
    transactionRepo.findById.mockResolvedValue(null);
    const result = await useCase.execute('non-existent', payDto);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('TRANSACTION_NOT_FOUND');
  });

  it('should fail when transaction already processed', async () => {
    transactionRepo.findById.mockResolvedValue({ ...pendingTransaction, status: 'APPROVED' });
    const result = await useCase.execute('txn-1', payDto);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('ALREADY_PROCESSED');
  });

  it('should fail when wompi payment fails', async () => {
    transactionRepo.findById.mockResolvedValue(pendingTransaction);
    wompiService.processPayment.mockResolvedValue({
      success: false,
      error: new AppError('PAYMENT_FAILED', 'Card declined'),
    });

    const result = await useCase.execute('txn-1', payDto);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('PAYMENT_FAILED');
  });
});
