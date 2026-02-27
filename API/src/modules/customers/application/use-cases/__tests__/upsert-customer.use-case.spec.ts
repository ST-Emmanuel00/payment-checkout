import { Test, TestingModule } from '@nestjs/testing';
import { UpsertCustomerUseCase } from '../upsert-customer.use-case';
import { CUSTOMER_REPOSITORY } from '../../../domain/customer.repository.port';
import type { CustomerRepositoryPort } from '../../../domain/customer.repository.port';
import type { Customer } from '../../../domain/customer.entity';
import { UpsertCustomerDto } from '../../dto/upsert-customer.dto';

const mockCustomer: Customer = {
  id: 'uuid-c1',
  email: 'test@example.com',
  fullName: 'Test User',
  phone: '+573001234567',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('UpsertCustomerUseCase', () => {
  let useCase: UpsertCustomerUseCase;
  let customerRepo: jest.Mocked<CustomerRepositoryPort>;

  beforeEach(async () => {
    const mockRepo = {
      upsertByEmail: jest.fn(),
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpsertCustomerUseCase,
        { provide: CUSTOMER_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    useCase = module.get(UpsertCustomerUseCase);
    customerRepo = module.get(CUSTOMER_REPOSITORY);
  });

  it('should create/update customer and return it', async () => {
    customerRepo.upsertByEmail.mockResolvedValue(mockCustomer);

    const dto: UpsertCustomerDto = {
      email: 'test@example.com',
      fullName: 'Test User',
      phone: '+573001234567',
    };

    const result = await useCase.execute(dto);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(mockCustomer);
      expect(result.data.email).toBe('test@example.com');
    }
  });

  it('should upsert without phone', async () => {
    customerRepo.upsertByEmail.mockResolvedValue({ ...mockCustomer, phone: null });

    const dto: UpsertCustomerDto = {
      email: 'test@example.com',
      fullName: 'Test User',
    };

    const result = await useCase.execute(dto);
    expect(result.success).toBe(true);
    expect(customerRepo.upsertByEmail).toHaveBeenCalledWith({
      email: 'test@example.com',
      fullName: 'Test User',
      phone: undefined,
    });
  });
});
