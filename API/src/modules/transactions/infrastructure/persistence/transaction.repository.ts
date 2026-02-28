import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Transaction, TransactionStatus } from '../../domain/transaction.entity';
import {
  CreateTransactionData,
  TransactionRepositoryPort,
  UpdateTransactionData,
} from '../../domain/transaction.repository.port';
import { TransactionModel } from './transaction.model';

@Injectable()
export class TransactionRepository implements TransactionRepositoryPort {
  constructor(
    @InjectModel(TransactionModel)
    private readonly model: typeof TransactionModel,
  ) {}

  async create(data: CreateTransactionData): Promise<Transaction> {
    const model = await this.model.create({
      customerId: data.customerId,
      productId: data.productId,
      amountInCents: data.amountInCents,
      baseFeeCents: data.baseFeeCents,
      deliveryFeeCents: data.deliveryFeeCents,
      totalInCents: data.totalInCents,
      reference: data.reference,
      currency: data.currency ?? 'COP',
      status: TransactionStatus.PENDING,
    });
    return this.toDomain(model);
  }

  async findById(id: string): Promise<Transaction | null> {
    const model = await this.model.findByPk(id);
    return model ? this.toDomain(model) : null;
  }

  async update(id: string, data: UpdateTransactionData): Promise<Transaction> {
    await this.model.update(data, { where: { id } });
    const model = await this.model.findByPk(id);
    return this.toDomain(model!);
  }

  private toDomain(model: TransactionModel): Transaction {
    return {
      id: model.id,
      customerId: model.customerId,
      productId: model.productId,
      wompiId: model.wompiId,
      status: model.status as TransactionStatus,
      amountInCents: model.amountInCents,
      baseFeeCents: model.baseFeeCents,
      deliveryFeeCents: model.deliveryFeeCents,
      totalInCents: model.totalInCents,
      currency: model.currency,
      reference: model.reference,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    };
  }
}
