import { Test, TestingModule } from '@nestjs/testing';
import { GetProductByIdUseCase } from '../get-product-by-id.use-case';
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

describe('GetProductByIdUseCase', () => {
  let useCase: GetProductByIdUseCase;
  let productRepo: jest.Mocked<ProductRepositoryPort>;

  beforeEach(async () => {
    const mockRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetProductByIdUseCase,
        { provide: PRODUCT_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    useCase = module.get(GetProductByIdUseCase);
    productRepo = module.get(PRODUCT_REPOSITORY);
  });

  it('should return product when found', async () => {
    productRepo.findById.mockResolvedValue(mockProduct);
    const result = await useCase.execute('uuid-1');
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toEqual(mockProduct);
  });

  it('should return PRODUCT_NOT_FOUND error when not found', async () => {
    productRepo.findById.mockResolvedValue(null);
    const result = await useCase.execute('non-existent');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('PRODUCT_NOT_FOUND');
    }
  });
});
