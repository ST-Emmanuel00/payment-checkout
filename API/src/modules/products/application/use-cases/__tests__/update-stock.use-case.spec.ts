import { Test, TestingModule } from '@nestjs/testing';
import { UpdateStockUseCase } from '../update-stock.use-case';
import { PRODUCT_REPOSITORY } from '../../../domain/product.repository.port';
import type { ProductRepositoryPort } from '../../../domain/product.repository.port';
import type { Product } from '../../../domain/product.entity';

const mockProduct: Product = {
  id: 'uuid-1',
  name: 'Laptop',
  description: 'Gaming laptop',
  price: 150000000,
  imageUrl: null,
  stock: 5,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('UpdateStockUseCase', () => {
  let useCase: UpdateStockUseCase;
  let productRepo: jest.Mocked<ProductRepositoryPort>;

  beforeEach(async () => {
    const mockRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateStockUseCase,
        { provide: PRODUCT_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    useCase = module.get(UpdateStockUseCase);
    productRepo = module.get(PRODUCT_REPOSITORY);
  });

  it('should decrement stock successfully', async () => {
    productRepo.findById.mockResolvedValue(mockProduct);
    productRepo.decrementStock.mockResolvedValue(undefined);
    const result = await useCase.execute('uuid-1');
    expect(result.success).toBe(true);
    expect(productRepo.decrementStock).toHaveBeenCalledWith('uuid-1');
  });

  it('should fail when product not found', async () => {
    productRepo.findById.mockResolvedValue(null);
    const result = await useCase.execute('non-existent');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('PRODUCT_NOT_FOUND');
  });

  it('should fail when stock is 0', async () => {
    productRepo.findById.mockResolvedValue({ ...mockProduct, stock: 0 });
    const result = await useCase.execute('uuid-1');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('OUT_OF_STOCK');
  });
});
