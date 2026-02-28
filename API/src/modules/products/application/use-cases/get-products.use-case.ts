import { Inject, Injectable } from '@nestjs/common';
import type { Product } from '../../domain/product.entity';
import { PRODUCT_REPOSITORY } from '../../domain/product.repository.port';
import type { ProductRepositoryPort } from '../../domain/product.repository.port';
import { Result, fail, ok } from '../../../../shared/result/result.type';

@Injectable()
export class GetProductsUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepo: ProductRepositoryPort,
  ) { }

  async execute(): Promise<Result<Product[]>> {
    const products = await this.productRepo.findAll();
    return ok(products);
  }
}
