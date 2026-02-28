import { Test, TestingModule } from '@nestjs/testing';
import { CustomersService } from '../customers.service';
import { UpsertCustomerUseCase } from '../use-cases/upsert-customer.use-case';
import { ok, fail } from '../../../../shared/result/result.type';
import { AppError } from '../../../../shared/errors/app.error';
import type { Customer } from '../../domain/customer.entity';
import { UpsertCustomerDto } from '../dto/upsert-customer.dto';

const mockCustomer: Customer = {
  id: 'uuid-c1',
  email: 'test@example.com',
  fullName: 'Test User',
  phone: '+573001234567',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('CustomersService', () => {
  let service: CustomersService;
  let upsertUseCase: jest.Mocked<UpsertCustomerUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: UpsertCustomerUseCase, useValue: { execute: jest.fn() } },
      ],
    }).compile();

    service = module.get(CustomersService);
    upsertUseCase = module.get(UpsertCustomerUseCase);
  });

  it('upsert() delegates to UpsertCustomerUseCase', async () => {
    upsertUseCase.execute.mockResolvedValue(ok(mockCustomer));

    const dto: UpsertCustomerDto = {
      email: 'test@example.com',
      fullName: 'Test User',
      phone: '+573001234567',
    };

    const result = await service.upsert(dto);
    expect(result.success).toBe(true);
    expect(upsertUseCase.execute).toHaveBeenCalledWith(dto);
  });

  it('upsert() propagates failure from use case', async () => {
    upsertUseCase.execute.mockResolvedValue(
      fail(new AppError('CUSTOMER_ERROR', 'Error al crear cliente')),
    );

    const result = await service.upsert({ email: 'x@x.com', fullName: 'X' });
    expect(result.success).toBe(false);
  });
});
