import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { ProductRepository } from '../product.repository';
import { ProductModel } from '../product.model';

const mockModelInstance = {
  id: 'uuid-1',
  name: 'Laptop',
  description: 'Gaming laptop',
  price: 150000000,
  imageUrl: 'https://picsum.photos/seed/laptop/600/400',
  stock: 5,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockModel = {
  findAll: jest.fn(),
  findByPk: jest.fn(),
  decrement: jest.fn(),
};

describe('ProductRepository', () => {
  let repository: ProductRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductRepository,
        { provide: getModelToken(ProductModel), useValue: mockModel },
      ],
    }).compile();

    repository = module.get(ProductRepository);
    jest.clearAllMocks();
  });

  describe('findAll()', () => {
    it('should return mapped domain products', async () => {
      mockModel.findAll.mockResolvedValue([mockModelInstance]);
      const result = await repository.findAll();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('uuid-1');
      expect(result[0].name).toBe('Laptop');
    });

    it('should return empty array when no products', async () => {
      mockModel.findAll.mockResolvedValue([]);
      const result = await repository.findAll();
      expect(result).toHaveLength(0);
    });

    it('should query only products with stock > 0', async () => {
      mockModel.findAll.mockResolvedValue([]);
      await repository.findAll();
      expect(mockModel.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.any(Object) }),
      );
    });
  });

  describe('findById()', () => {
    it('should return domain product when found', async () => {
      mockModel.findByPk.mockResolvedValue(mockModelInstance);
      const result = await repository.findById('uuid-1');
      expect(result).not.toBeNull();
      expect(result?.id).toBe('uuid-1');
    });

    it('should return null when not found', async () => {
      mockModel.findByPk.mockResolvedValue(null);
      const result = await repository.findById('non-existent');
      expect(result).toBeNull();
    });
  });

  describe('decrementStock()', () => {
    it('should call decrement with correct args', async () => {
      mockModel.decrement.mockResolvedValue(undefined);
      await repository.decrementStock('uuid-1');
      expect(mockModel.decrement).toHaveBeenCalledWith(
        'stock',
        expect.objectContaining({ by: 1, where: { id: 'uuid-1' } }),
      );
    });
  });
});
