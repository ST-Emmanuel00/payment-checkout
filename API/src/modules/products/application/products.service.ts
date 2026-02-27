import { Injectable } from '@nestjs/common';
import { GetProductsUseCase } from './use-cases/get-products.use-case';
import { GetProductByIdUseCase } from './use-cases/get-product-by-id.use-case';
import { UpdateStockUseCase } from './use-cases/update-stock.use-case';
import { Product } from '../domain/product.entity';
import { Result } from '../../../shared/result/result.type';

@Injectable()
export class ProductsService {
  constructor(
    private readonly getProductsUseCase: GetProductsUseCase,
    private readonly getProductByIdUseCase: GetProductByIdUseCase,
    private readonly updateStockUseCase: UpdateStockUseCase,
  ) {}

  findAll(): Promise<Result<Product[]>> {
    return this.getProductsUseCase.execute();
  }

  findById(id: string): Promise<Result<Product>> {
    return this.getProductByIdUseCase.execute(id);
  }

  decrementStock(productId: string): Promise<Result<void>> {
    return this.updateStockUseCase.execute(productId);
  }
}
