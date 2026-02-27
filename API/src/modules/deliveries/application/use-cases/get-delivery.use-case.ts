import { Inject, Injectable } from '@nestjs/common';
import type { Delivery } from '../../domain/delivery.entity';
import { DeliveryErrors } from '../../domain/delivery.errors';
import { DELIVERY_REPOSITORY } from '../../domain/delivery.repository.port';
import type { DeliveryRepositoryPort } from '../../domain/delivery.repository.port';
import { Result, fail, ok } from '../../../../shared/result/result.type';

@Injectable()
export class GetDeliveryUseCase {
  constructor(
    @Inject(DELIVERY_REPOSITORY)
    private readonly deliveryRepo: DeliveryRepositoryPort,
  ) {}

  async execute(transactionId: string): Promise<Result<Delivery>> {
    const delivery = await this.deliveryRepo.findByTransactionId(transactionId);
    if (!delivery) return fail(DeliveryErrors.notFound());
    return ok(delivery);
  }
}
