import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomersController } from '../customers.controller';
import { CustomersService } from '../../../application/customers.service';
import { ok, fail } from '../../../../../shared/result/result.type';
import { AppError } from '../../../../../shared/errors/app.error';
import type { Customer } from '../../../domain/customer.entity';
import { UpsertCustomerDto } from '../../../application/dto/upsert-customer.dto';

const mockCustomer: Customer = {
  id: 'uuid-c1',
  email: 'test@example.com',
  fullName: 'Test User',
  phone: '+573001234567',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('CustomersController', () => {
  let controller: CustomersController;
  let service: jest.Mocked<CustomersService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomersController],
      providers: [
        { provide: CustomersService, useValue: { upsert: jest.fn() } },
      ],
    }).compile();

    controller = module.get(CustomersController);
    service = module.get(CustomersService);
  });

  describe('upsert()', () => {
    const dto: UpsertCustomerDto = {
      email: 'test@example.com',
      fullName: 'Test User',
      phone: '+573001234567',
    };

    it('should return customer on success', async () => {
      service.upsert.mockResolvedValue(ok(mockCustomer));
      const result = await controller.upsert(dto);
      expect(result).toEqual(mockCustomer);
      expect(service.upsert).toHaveBeenCalledWith(dto);
    });

    it('should throw HttpException on failure', async () => {
      service.upsert.mockResolvedValue(
        fail(new AppError('INTERNAL_ERROR', 'Error interno')),
      );
      await expect(controller.upsert(dto)).rejects.toThrow(HttpException);
    });

    it('should throw 500 for unknown error', async () => {
      service.upsert.mockResolvedValue(
        fail(new AppError('UNKNOWN', 'Error desconocido')),
      );
      try {
        await controller.upsert(dto);
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
      }
    });
  });
});
