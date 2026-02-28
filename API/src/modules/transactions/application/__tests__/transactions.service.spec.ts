import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsService } from '../transactions.service';
import { CreateTransactionUseCase } from '../use-cases/create-transaction.use-case';
import { GetTransactionUseCase } from '../use-cases/get-transaction.use-case';
import { PayTransactionUseCase } from '../use-cases/pay-transaction.use-case';
import { ok, fail } from '../../../../shared/result/result.type';
import { AppError } from '../../../../shared/errors/app.error';
import type { Transaction } from '../../domain/transaction.entity';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { PayTransactionDto } from '../dto/pay-transaction.dto';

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

describe('TransactionsService', () => {
  let service: TransactionsService;
  let createUseCase: jest.Mocked<CreateTransactionUseCase>;
  let getUseCase: jest.Mocked<GetTransactionUseCase>;
  let payUseCase: jest.Mocked<PayTransactionUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: CreateTransactionUseCase, useValue: { execute: jest.fn() } },
        { provide: GetTransactionUseCase, useValue: { execute: jest.fn() } },
        { provide: PayTransactionUseCase, useValue: { execute: jest.fn() } },
      ],
    }).compile();

    service = module.get(TransactionsService);
    createUseCase = module.get(CreateTransactionUseCase);
    getUseCase = module.get(GetTransactionUseCase);
    payUseCase = module.get(PayTransactionUseCase);
  });

  it('create() delegates to CreateTransactionUseCase', async () => {
    createUseCase.execute.mockResolvedValue(ok(mockTransaction));
    const dto: CreateTransactionDto = { customerId: 'cust-1', productId: 'prod-1' };
    const result = await service.create(dto);
    expect(result.success).toBe(true);
    expect(createUseCase.execute).toHaveBeenCalledWith(dto);
  });

  it('create() propagates failure', async () => {
    createUseCase.execute.mockResolvedValue(
      fail(new AppError('OUT_OF_STOCK', 'Sin stock')),
    );
    const result = await service.create({ customerId: 'c1', productId: 'p1' });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('OUT_OF_STOCK');
  });

  it('findById() delegates to GetTransactionUseCase', async () => {
    getUseCase.execute.mockResolvedValue(ok(mockTransaction));
    const result = await service.findById('txn-1');
    expect(result.success).toBe(true);
    expect(getUseCase.execute).toHaveBeenCalledWith('txn-1');
  });

  it('findById() propagates TRANSACTION_NOT_FOUND', async () => {
    getUseCase.execute.mockResolvedValue(
      fail(new AppError('TRANSACTION_NOT_FOUND', 'No encontrada')),
    );
    const result = await service.findById('non-existent');
    expect(result.success).toBe(false);
  });

  it('pay() delegates to PayTransactionUseCase with id and dto', async () => {
    payUseCase.execute.mockResolvedValue(ok(mockTransaction));
    const dto: PayTransactionDto = {
      number: '4242424242424242',
      cvc: '123',
      expMonth: '12',
      expYear: '29',
      cardHolder: 'Test User',
      email: 'test@example.com',
      address: 'Calle 1',
      city: 'Bogotá',
    };
    const result = await service.pay('txn-1', dto);
    expect(result.success).toBe(true);
    expect(payUseCase.execute).toHaveBeenCalledWith('txn-1', dto);
  });
});
