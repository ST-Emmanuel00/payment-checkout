import { Inject, Injectable } from '@nestjs/common';
import type { Product } from '../../domain/product.entity';
import { ProductErrors } from '../../domain/product.errors';
import { PRODUCT_REPOSITORY } from '../../domain/product.repository.port';
import type { ProductRepositoryPort } from '../../domain/product.repository.port';
import { Result, fail, ok } from '../../../../shared/result/result.type';

@Injectable()
export class GetProductByIdUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepo: ProductRepositoryPort,
  ) {}

  async execute(id: string): Promise<Result<Product>> {
    const product = await this.productRepo.findById(id);
    if (!product) return fail(ProductErrors.notFound());
    return ok(product);
  }
}
