import { Inject, Injectable } from '@nestjs/common';
import { ProductErrors } from '../../domain/product.errors';
import { PRODUCT_REPOSITORY } from '../../domain/product.repository.port';
import type { ProductRepositoryPort } from '../../domain/product.repository.port';
import { Result, fail, ok } from '../../../../shared/result/result.type';

@Injectable()
export class UpdateStockUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepo: ProductRepositoryPort,
  ) {}

  async execute(productId: string): Promise<Result<void>> {
    const product = await this.productRepo.findById(productId);
    if (!product) return fail(ProductErrors.notFound());
    if (product.stock < 1) return fail(ProductErrors.outOfStock());

    await this.productRepo.decrementStock(productId);
    return ok(undefined);
  }
}
