import { Inject, Injectable } from '@nestjs/common';
import type { Transaction } from '../../domain/transaction.entity';
import { TRANSACTION_REPOSITORY } from '../../domain/transaction.repository.port';
import type { TransactionRepositoryPort } from '../../domain/transaction.repository.port';
import { TransactionErrors } from '../../domain/transaction.errors';
import { PayTransactionDto } from '../dto/pay-transaction.dto';
import { Result, fail, ok } from '../../../../shared/result/result.type';
import { WompiService } from '../../infrastructure/services/wompi.service';
import { PRODUCT_REPOSITORY } from '../../../products/domain/product.repository.port';
import type { ProductRepositoryPort } from '../../../products/domain/product.repository.port';
import { DELIVERY_REPOSITORY } from '../../../deliveries/domain/delivery.repository.port';
import type { DeliveryRepositoryPort } from '../../../deliveries/domain/delivery.repository.port';
import { CUSTOMER_REPOSITORY } from '../../../customers/domain/customer.repository.port';
import type { CustomerRepositoryPort } from '../../../customers/domain/customer.repository.port';

@Injectable()
export class PayTransactionUseCase {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepo: TransactionRepositoryPort,
    @Inject(PRODUCT_REPOSITORY)
    private readonly productRepo: ProductRepositoryPort,
    @Inject(DELIVERY_REPOSITORY)
    private readonly deliveryRepo: DeliveryRepositoryPort,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepo: CustomerRepositoryPort,
    private readonly wompiService: WompiService,
  ) {}

  async execute(transactionId: string, dto: PayTransactionDto): Promise<Result<Transaction>> {
    const transaction = await this.transactionRepo.findById(transactionId);
    if (!transaction) return fail(TransactionErrors.notFound());
    if (transaction.status !== 'PENDING') return fail(TransactionErrors.alreadyProcessed());

    const payResult = await this.wompiService.processPayment({
      number: dto.number,
      cvc: dto.cvc,
      expMonth: dto.expMonth,
      expYear: dto.expYear,
      cardHolder: dto.cardHolder,
      email: dto.email,
      reference: transaction.reference,
      totalInCents: transaction.totalInCents,
    });

    if (!payResult.success) return fail(payResult.error);

    const { wompiId, status } = payResult.data;

    const updated = await this.transactionRepo.update(transactionId, { wompiId, status });

    if (status === 'APPROVED') {
      await this.productRepo.decrementStock(transaction.productId);
      await this.deliveryRepo.create({
        transactionId,
        customerId: transaction.customerId,
        productId: transaction.productId,
        address: dto.address,
        city: dto.city,
      });
    }

    return ok(updated);
  }
}
