import { Injectable } from '@nestjs/common';
import { GetDeliveryUseCase } from './use-cases/get-delivery.use-case';
import { Delivery } from '../domain/delivery.entity';
import { Result } from '../../../shared/result/result.type';

@Injectable()
export class DeliveriesService {
  constructor(private readonly getDeliveryUseCase: GetDeliveryUseCase) {}

  findByTransactionId(transactionId: string): Promise<Result<Delivery>> {
    return this.getDeliveryUseCase.execute(transactionId);
  }
}
