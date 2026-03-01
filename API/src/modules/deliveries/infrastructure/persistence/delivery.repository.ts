import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Delivery, DeliveryStatus } from '../../domain/delivery.entity';
import { CreateDeliveryData, DeliveryRepositoryPort } from '../../domain/delivery.repository.port';
import { DeliveryModel } from './delivery.model';
import { CustomerModel } from '../../../customers/infrastructure/persistence/customer.model';
import { ProductModel } from '../../../products/infrastructure/persistence/product.model';
import { TransactionModel } from '../../../transactions/infrastructure/persistence/transaction.model';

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
    const model = await this.model.findOne({
      where: { transactionId },
      include: [
        { model: CustomerModel, as: 'customer' },
        { model: ProductModel, as: 'product' },
        { model: TransactionModel, as: 'transaction' },
      ],
    });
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
      ...(model.customer && {
        customer: {
          id: model.customer.id,
          email: model.customer.email,
          fullName: model.customer.fullName,
          phone: model.customer.phone,
        },
      }),
      ...(model.product && {
        product: {
          id: model.product.id,
          name: model.product.name,
          description: model.product.description,
          price: model.product.price,
          imageUrl: model.product.imageUrl,
          stock: model.product.stock,
        },
      }),
      ...(model.transaction && {
        transaction: {
          id: model.transaction.id,
          reference: model.transaction.reference,
          status: model.transaction.status,
          amountInCents: model.transaction.amountInCents,
          baseFeeCents: model.transaction.baseFeeCents,
          deliveryFeeCents: model.transaction.deliveryFeeCents,
          totalInCents: model.transaction.totalInCents,
          currency: model.transaction.currency,
          wompiId: model.transaction.wompiId,
        },
      }),
    };
  }
}
