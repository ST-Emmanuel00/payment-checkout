import { Test, TestingModule } from '@nestjs/testing';
import { GetDeliveryUseCase } from '../get-delivery.use-case';
import { DELIVERY_REPOSITORY } from '../../../domain/delivery.repository.port';
import type { DeliveryRepositoryPort } from '../../../domain/delivery.repository.port';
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

describe('GetDeliveryUseCase', () => {
  let useCase: GetDeliveryUseCase;
  let deliveryRepo: jest.Mocked<DeliveryRepositoryPort>;

  beforeEach(async () => {
    const mockRepo = {
      create: jest.fn(),
      findByTransactionId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetDeliveryUseCase,
        { provide: DELIVERY_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    useCase = module.get(GetDeliveryUseCase);
    deliveryRepo = module.get(DELIVERY_REPOSITORY);
  });

  it('should return delivery when found', async () => {
    deliveryRepo.findByTransactionId.mockResolvedValue(mockDelivery);
    const result = await useCase.execute('txn-1');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(mockDelivery);
      expect(result.data.city).toBe('Bogotá');
    }
  });

  it('should return DELIVERY_NOT_FOUND when not found', async () => {
    deliveryRepo.findByTransactionId.mockResolvedValue(null);
    const result = await useCase.execute('non-existent');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('DELIVERY_NOT_FOUND');
  });
});
