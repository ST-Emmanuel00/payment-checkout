import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { DeliveriesController } from '../deliveries.controller';
import { DeliveriesService } from '../../../application/deliveries.service';
import { ok, fail } from '../../../../../shared/result/result.type';
import { AppError } from '../../../../../shared/errors/app.error';
import type { Delivery } from '../../../domain/delivery.entity';

const mockDelivery: Delivery = {
  id: 'del-1',
  transactionId: 'txn-1',
  customerId: 'cust-1',
  productId: 'prod-1',
  address: 'Calle 123 #45-67',
  city: 'Bogotá',
  status: 'PENDING',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('DeliveriesController', () => {
  let controller: DeliveriesController;
  let service: jest.Mocked<DeliveriesService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeliveriesController],
      providers: [
        { provide: DeliveriesService, useValue: { findByTransactionId: jest.fn() } },
      ],
    }).compile();

    controller = module.get(DeliveriesController);
    service = module.get(DeliveriesService);
  });

  describe('findByTransaction()', () => {
    it('should return delivery data when found', async () => {
      service.findByTransactionId.mockResolvedValue(ok(mockDelivery));
      const result = await controller.findByTransaction('txn-1');
      expect(result).toEqual(mockDelivery);
      expect(service.findByTransactionId).toHaveBeenCalledWith('txn-1');
    });

    it('should throw 404 when delivery not found', async () => {
      service.findByTransactionId.mockResolvedValue(
        fail(new AppError('DELIVERY_NOT_FOUND', 'Entrega no encontrada')),
      );
      try {
        await controller.findByTransaction('non-existent');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
      }
    });
  });
});
