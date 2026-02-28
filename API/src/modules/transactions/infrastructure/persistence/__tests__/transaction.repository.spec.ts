import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { TransactionRepository } from '../transaction.repository';
import { TransactionModel } from '../transaction.model';

const mockModelInstance = {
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

const mockModel = {
  create: jest.fn(),
  findByPk: jest.fn(),
  update: jest.fn(),
};

describe('TransactionRepository', () => {
  let repository: TransactionRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionRepository,
        { provide: getModelToken(TransactionModel), useValue: mockModel },
      ],
    }).compile();

    repository = module.get(TransactionRepository);
    jest.clearAllMocks();
  });

  describe('create()', () => {
    it('should create and return mapped domain transaction', async () => {
      mockModel.create.mockResolvedValue(mockModelInstance);
      const result = await repository.create({
        customerId: 'cust-1',
        productId: 'prod-1',
        amountInCents: 150000000,
        baseFeeCents: 300000,
        deliveryFeeCents: 800000,
        totalInCents: 151100000,
        reference: 'TXN-123',
      });
      expect(result.id).toBe('txn-1');
      expect(result.status).toBe('PENDING');
      expect(result.reference).toBe('TXN-123');
    });

    it('should default currency to COP', async () => {
      mockModel.create.mockResolvedValue(mockModelInstance);
      await repository.create({
        customerId: 'c1',
        productId: 'p1',
        amountInCents: 1000,
        baseFeeCents: 300000,
        deliveryFeeCents: 800000,
        totalInCents: 1101000,
        reference: 'TXN-1',
      });
      expect(mockModel.create).toHaveBeenCalledWith(
        expect.objectContaining({ currency: 'COP' }),
      );
    });
  });

  describe('findById()', () => {
    it('should return transaction when found', async () => {
      mockModel.findByPk.mockResolvedValue(mockModelInstance);
      const result = await repository.findById('txn-1');
      expect(result).not.toBeNull();
      expect(result?.id).toBe('txn-1');
    });

    it('should return null when not found', async () => {
      mockModel.findByPk.mockResolvedValue(null);
      const result = await repository.findById('non-existent');
      expect(result).toBeNull();
    });
  });

  describe('update()', () => {
    it('should update and return the updated transaction', async () => {
      const updated = { ...mockModelInstance, status: 'APPROVED', wompiId: 'wompi-1' };
      mockModel.update.mockResolvedValue([1]);
      mockModel.findByPk.mockResolvedValue(updated);

      const result = await repository.update('txn-1', { status: 'APPROVED', wompiId: 'wompi-1' });
      expect(result.status).toBe('APPROVED');
      expect(result.wompiId).toBe('wompi-1');
    });
  });
});
