import { Test, TestingModule } from '@nestjs/testing';
import { GetProductsUseCase } from '../get-products.use-case';
import { PRODUCT_REPOSITORY } from '../../../domain/product.repository.port';
import type { ProductRepositoryPort } from '../../../domain/product.repository.port';
import type { Product } from '../../../domain/product.entity';

const mockProduct: Product = {
  id: 'uuid-1',
  name: 'Laptop',
  description: 'Gaming laptop',
  price: 150000000,
  imageUrl: 'https://picsum.photos/seed/laptop/600/400',
  stock: 5,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('GetProductsUseCase', () => {
  let useCase: GetProductsUseCase;
  let productRepo: jest.Mocked<ProductRepositoryPort>;

  beforeEach(async () => {
    const mockRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      decrementStock: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetProductsUseCase,
        { provide: PRODUCT_REPOSITORY, useValue: mockRepo },
      ],
    }).compile();

    useCase = module.get(GetProductsUseCase);
    productRepo = module.get(PRODUCT_REPOSITORY);
  });

  it('should return all products successfully', async () => {
    productRepo.findAll.mockResolvedValue([mockProduct]);
    const result = await useCase.execute();
    expect(result.success).toBe(true);
    console.log('result: ', result)
    if (result.success) {
      expect(result.data).toHaveLength(1);
      expect(result.data[0]).toEqual(mockProduct);
    }
  });

  it('should return empty array when no products', async () => {
    productRepo.findAll.mockResolvedValue([]);
    const result = await useCase.execute();
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toHaveLength(0);
  });
});
