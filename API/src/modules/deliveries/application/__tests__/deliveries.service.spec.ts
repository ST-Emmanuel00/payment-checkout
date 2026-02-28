import { Test, TestingModule } from '@nestjs/testing';
import { DeliveriesService } from '../deliveries.service';
import { GetDeliveryUseCase } from '../use-cases/get-delivery.use-case';
import { ok, fail } from '../../../../shared/result/result.type';
import { AppError } from '../../../../shared/errors/app.error';
import type { Delivery } from '../../domain/delivery.entity';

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

describe('DeliveriesService', () => {
  let service: DeliveriesService;
  let getDeliveryUseCase: jest.Mocked<GetDeliveryUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveriesService,
        { provide: GetDeliveryUseCase, useValue: { execute: jest.fn() } },
      ],
    }).compile();

    service = module.get(DeliveriesService);
    getDeliveryUseCase = module.get(GetDeliveryUseCase);
  });

  it('findByTransactionId() delegates to GetDeliveryUseCase', async () => {
    getDeliveryUseCase.execute.mockResolvedValue(ok(mockDelivery));
    const result = await service.findByTransactionId('txn-1');
    expect(result.success).toBe(true);
    expect(getDeliveryUseCase.execute).toHaveBeenCalledWith('txn-1');
  });

  it('findByTransactionId() propagates DELIVERY_NOT_FOUND', async () => {
    getDeliveryUseCase.execute.mockResolvedValue(
      fail(new AppError('DELIVERY_NOT_FOUND', 'Entrega no encontrada')),
    );
    const result = await service.findByTransactionId('non-existent');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('DELIVERY_NOT_FOUND');
  });
});
