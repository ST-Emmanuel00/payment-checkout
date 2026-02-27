import { Inject, Injectable } from '@nestjs/common';
import type { Transaction } from '../../domain/transaction.entity';
import { TRANSACTION_REPOSITORY } from '../../domain/transaction.repository.port';
import type { TransactionRepositoryPort } from '../../domain/transaction.repository.port';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { Result, fail, ok } from '../../../../shared/result/result.type';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from '../../../../shared/constants/fees';
import { PRODUCT_REPOSITORY } from '../../../products/domain/product.repository.port';
import type { ProductRepositoryPort } from '../../../products/domain/product.repository.port';
import { ProductErrors } from '../../../products/domain/product.errors';

@Injectable()
export class CreateTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepo: TransactionRepositoryPort,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepo: ProductRepositoryPort,
  ) {}

  async execute(dto: CreateTransactionDto): Promise<Result<Transaction>> {
    const product = await this.productRepo.findById(dto.productId);
    if (!product) return fail(ProductErrors.notFound());
    if (product.stock < 1) return fail(ProductErrors.outOfStock());

    const reference = `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
    const totalInCents = product.price + BASE_FEE_CENTS + DELIVERY_FEE_CENTS;

    const transaction = await this.transactionRepo.create({
      customerId: dto.customerId,
      productId: dto.productId,
      amountInCents: product.price,
      baseFeeCents: BASE_FEE_CENTS,
      deliveryFeeCents: DELIVERY_FEE_CENTS,
      totalInCents,
      reference,
      currency: 'COP',
    });

    return ok(transaction);
  }
}
