import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { CustomerRepository } from '../customer.repository';
import { CustomerModel } from '../customer.model';

const mockModelInstance = {
  id: 'uuid-c1',
  email: 'test@example.com',
  fullName: 'Test User',
  phone: '+573001234567',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockModel = {
  upsert: jest.fn(),
  findByPk: jest.fn(),
};

describe('CustomerRepository', () => {
  let repository: CustomerRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerRepository,
        { provide: getModelToken(CustomerModel), useValue: mockModel },
      ],
    }).compile();

    repository = module.get(CustomerRepository);
    jest.clearAllMocks();
  });

  describe('upsertByEmail()', () => {
    it('should return mapped domain customer', async () => {
      mockModel.upsert.mockResolvedValue([mockModelInstance]);
      const result = await repository.upsertByEmail({
        email: 'test@example.com',
        fullName: 'Test User',
        phone: '+573001234567',
      });
      expect(result.email).toBe('test@example.com');
      expect(result.fullName).toBe('Test User');
    });

    it('should use null when phone is undefined', async () => {
      mockModel.upsert.mockResolvedValue([{ ...mockModelInstance, phone: null }]);
      await repository.upsertByEmail({ email: 'x@x.com', fullName: 'X', phone: undefined });
      expect(mockModel.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ phone: null }),
      );
    });
  });

  describe('findById()', () => {
    it('should return domain customer when found', async () => {
      mockModel.findByPk.mockResolvedValue(mockModelInstance);
      const result = await repository.findById('uuid-c1');
      expect(result).not.toBeNull();
      expect(result?.id).toBe('uuid-c1');
    });

    it('should return null when not found', async () => {
      mockModel.findByPk.mockResolvedValue(null);
      const result = await repository.findById('non-existent');
      expect(result).toBeNull();
    });
  });
});
