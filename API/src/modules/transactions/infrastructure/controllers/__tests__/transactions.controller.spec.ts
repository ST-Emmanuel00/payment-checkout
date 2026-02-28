import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { TransactionsController } from '../transactions.controller';
import { TransactionsService } from '../../../application/transactions.service';
import { ok, fail } from '../../../../../shared/result/result.type';
import { AppError } from '../../../../../shared/errors/app.error';
import type { Transaction } from '../../../domain/transaction.entity';
import { CreateTransactionDto } from '../../../application/dto/create-transaction.dto';
import { PayTransactionDto } from '../../../application/dto/pay-transaction.dto';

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

const payDto: PayTransactionDto = {
  number: '4242424242424242',
  cvc: '123',
  expMonth: '12',
  expYear: '29',
  cardHolder: 'Test User',
  email: 'test@example.com',
  address: 'Calle 1',
  city: 'Bogotá',
};

describe('TransactionsController', () => {
  let controller: TransactionsController;
  let service: jest.Mocked<TransactionsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [
        {
          provide: TransactionsService,
          useValue: { create: jest.fn(), findById: jest.fn(), pay: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get(TransactionsController);
    service = module.get(TransactionsService);
  });

  describe('create()', () => {
    const createDto: CreateTransactionDto = { customerId: 'cust-1', productId: 'prod-1' };

    it('should return created transaction', async () => {
      service.create.mockResolvedValue(ok(mockTransaction));
      const result = await controller.create(createDto);
      expect(result).toEqual(mockTransaction);
    });

    it('should throw 422 when out of stock', async () => {
      service.create.mockResolvedValue(fail(new AppError('OUT_OF_STOCK', 'Sin stock')));
      try {
        await controller.create(createDto);
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
      }
    });
  });

  describe('findById()', () => {
    it('should return transaction when found', async () => {
      service.findById.mockResolvedValue(ok(mockTransaction));
      const result = await controller.findById('txn-1');
      expect(result).toEqual(mockTransaction);
    });

    it('should throw 404 when transaction not found', async () => {
      service.findById.mockResolvedValue(
        fail(new AppError('TRANSACTION_NOT_FOUND', 'No encontrada')),
      );
      try {
        await controller.findById('non-existent');
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
      }
    });
  });

  describe('pay()', () => {
    it('should return updated transaction after payment', async () => {
      const approved = { ...mockTransaction, status: 'APPROVED', wompiId: 'wompi-1' };
      service.pay.mockResolvedValue(ok(approved as Transaction));
      const result = await controller.pay('txn-1', payDto);
      expect(result).toEqual(approved);
    });

    it('should throw 422 when payment fails', async () => {
      service.pay.mockResolvedValue(fail(new AppError('PAYMENT_FAILED', 'Tarjeta rechazada')));
      try {
        await controller.pay('txn-1', payDto);
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
      }
    });

    it('should throw 422 when already processed', async () => {
      service.pay.mockResolvedValue(fail(new AppError('ALREADY_PROCESSED', 'Ya procesada')));
      try {
        await controller.pay('txn-1', payDto);
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
      }
    });
  });
});
