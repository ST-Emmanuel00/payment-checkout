import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Delivery, DeliveryStatus } from '../../domain/delivery.entity';
import { CreateDeliveryData, DeliveryRepositoryPort } from '../../domain/delivery.repository.port';
import { DeliveryModel } from './delivery.model';

@Injectable()
export class DeliveryRepository implements DeliveryRepositoryPort {
  constructor(
    @InjectModel(DeliveryModel)
    private readonly model: typeof DeliveryModel,
  ) {}

  async create(data: CreateDeliveryData): Promise<Delivery> {
    const model = await this.model.create({
      transactionId: data.transactionId,
      customerId: data.customerId,
      productId: data.productId,
      address: data.address,
      city: data.city,
      status: 'PENDING',
    });
    return this.toDomain(model);
  }

  async findByTransactionId(transactionId: string): Promise<Delivery | null> {
    const model = await this.model.findOne({ where: { transactionId } });
    return model ? this.toDomain(model) : null;
  }

  private toDomain(model: DeliveryModel): Delivery {
    return {
      id: model.id,
      transactionId: model.transactionId,
      customerId: model.customerId,
      productId: model.productId,
      address: model.address,
      city: model.city,
      status: model.status as DeliveryStatus,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    };
  }
}
