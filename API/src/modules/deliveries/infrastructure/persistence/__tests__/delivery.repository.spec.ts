import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { DeliveryRepository } from '../delivery.repository';
import { DeliveryModel } from '../delivery.model';

const mockTransaction = {
  id: 'txn-1',
  reference: 'TXN-123',
  status: 'APPROVED',
  amountInCents: 150000000,
  baseFeeCents: 300000,
  deliveryFeeCents: 800000,
  totalInCents: 151100000,
  currency: 'COP',
  wompiId: 'wompi-abc',
};

const mockModelInstance = {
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

const mockModelInstanceWithRelations = {
  ...mockModelInstance,
  customer: { id: 'cust-1', email: 'a@b.com', fullName: 'Test User', phone: null },
  product: { id: 'prod-1', name: 'Laptop', description: 'Gaming', price: 150000000, imageUrl: null, stock: 4 },
  transaction: mockTransaction,
};

const mockModel = {
  create: jest.fn(),
  findOne: jest.fn(),
};

describe('DeliveryRepository', () => {
  let repository: DeliveryRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveryRepository,
        { provide: getModelToken(DeliveryModel), useValue: mockModel },
      ],
    }).compile();

    repository = module.get(DeliveryRepository);
    jest.clearAllMocks();
  });

  describe('create()', () => {
    it('should create and return mapped domain delivery', async () => {
      mockModel.create.mockResolvedValue(mockModelInstance);
      const result = await repository.create({
        transactionId: 'txn-1',
        customerId: 'cust-1',
        productId: 'prod-1',
        address: 'Calle 123 #45-67',
        city: 'Bogotá',
      });
      expect(result.id).toBe('del-1');
      expect(result.status).toBe('PENDING');
      expect(result.city).toBe('Bogotá');
    });

    it('should create with PENDING status', async () => {
      mockModel.create.mockResolvedValue(mockModelInstance);
      await repository.create({
        transactionId: 'txn-1',
        customerId: 'cust-1',
        productId: 'prod-1',
        address: 'Calle 1',
        city: 'Medellín',
      });
      expect(mockModel.create).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'PENDING' }),
      );
    });
  });

  describe('findByTransactionId()', () => {
    it('should return delivery when found', async () => {
      mockModel.findOne.mockResolvedValue(mockModelInstance);
      const result = await repository.findByTransactionId('txn-1');
      expect(result).not.toBeNull();
      expect(result?.transactionId).toBe('txn-1');
    });

    it('should return null when not found', async () => {
      mockModel.findOne.mockResolvedValue(null);
      const result = await repository.findByTransactionId('non-existent');
      expect(result).toBeNull();
    });

    it('should query by transactionId', async () => {
      mockModel.findOne.mockResolvedValue(null);
      await repository.findByTransactionId('txn-1');
      expect(mockModel.findOne).toHaveBeenCalledWith(
        expect.objectContaining({ where: { transactionId: 'txn-1' } }),
      );
    });

    it('should include TransactionModel in query', async () => {
      mockModel.findOne.mockResolvedValue(null);
      await repository.findByTransactionId('txn-1');
      expect(mockModel.findOne).toHaveBeenCalledWith(
        expect.objectContaining({
          include: expect.arrayContaining([
            expect.objectContaining({ as: 'transaction' }),
          ]),
        }),
      );
    });

    it('should map transaction when present', async () => {
      mockModel.findOne.mockResolvedValue(mockModelInstanceWithRelations);
      const result = await repository.findByTransactionId('txn-1');
      expect(result?.transaction).toBeDefined();
      expect(result?.transaction?.id).toBe('txn-1');
      expect(result?.transaction?.reference).toBe('TXN-123');
      expect(result?.transaction?.status).toBe('APPROVED');
      expect(result?.transaction?.amountInCents).toBe(150000000);
      expect(result?.transaction?.baseFeeCents).toBe(300000);
      expect(result?.transaction?.deliveryFeeCents).toBe(800000);
      expect(result?.transaction?.totalInCents).toBe(151100000);
      expect(result?.transaction?.currency).toBe('COP');
      expect(result?.transaction?.wompiId).toBe('wompi-abc');
    });

    it('should not include transaction field when relation is absent', async () => {
      mockModel.findOne.mockResolvedValue(mockModelInstance);
      const result = await repository.findByTransactionId('txn-1');
      expect(result?.transaction).toBeUndefined();
    });
  });
});
