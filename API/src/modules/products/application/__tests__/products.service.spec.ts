import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from '../products.service';
import { GetProductsUseCase } from '../use-cases/get-products.use-case';
import { GetProductByIdUseCase } from '../use-cases/get-product-by-id.use-case';
import { UpdateStockUseCase } from '../use-cases/update-stock.use-case';
import { ok, fail } from '../../../../shared/result/result.type';
import { AppError } from '../../../../shared/errors/app.error';
import type { Product } from '../../domain/product.entity';

const mockProduct: Product = {
  id: 'prod-1',
  name: 'Laptop',
  description: 'Gaming laptop',
  price: 150000000,
  imageUrl: null,
  stock: 5,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('ProductsService', () => {
  let service: ProductsService;
  let getProductsUseCase: jest.Mocked<GetProductsUseCase>;
  let getProductByIdUseCase: jest.Mocked<GetProductByIdUseCase>;
  let updateStockUseCase: jest.Mocked<UpdateStockUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: GetProductsUseCase, useValue: { execute: jest.fn() } },
        { provide: GetProductByIdUseCase, useValue: { execute: jest.fn() } },
        { provide: UpdateStockUseCase, useValue: { execute: jest.fn() } },
      ],
    }).compile();

    service = module.get(ProductsService);
    getProductsUseCase = module.get(GetProductsUseCase);
    getProductByIdUseCase = module.get(GetProductByIdUseCase);
    updateStockUseCase = module.get(UpdateStockUseCase);
  });

  it('findAll() delegates to GetProductsUseCase', async () => {
    getProductsUseCase.execute.mockResolvedValue(ok([mockProduct]));
    const result = await service.findAll();
    expect(result.success).toBe(true);
    expect(getProductsUseCase.execute).toHaveBeenCalledTimes(1);
  });

  it('findById() delegates to GetProductByIdUseCase with id', async () => {
    getProductByIdUseCase.execute.mockResolvedValue(ok(mockProduct));
    const result = await service.findById('prod-1');
    expect(result.success).toBe(true);
    expect(getProductByIdUseCase.execute).toHaveBeenCalledWith('prod-1');
  });

  it('findById() propagates failure', async () => {
    getProductByIdUseCase.execute.mockResolvedValue(
      fail(new AppError('PRODUCT_NOT_FOUND', 'No encontrado')),
    );
    const result = await service.findById('non-existent');
    expect(result.success).toBe(false);
  });

  it('decrementStock() delegates to UpdateStockUseCase with productId', async () => {
    updateStockUseCase.execute.mockResolvedValue(ok(undefined));
    await service.decrementStock('prod-1');
    expect(updateStockUseCase.execute).toHaveBeenCalledWith('prod-1');
  });
});
