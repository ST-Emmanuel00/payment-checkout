import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Customer } from '../../domain/customer.entity';
import { CustomerRepositoryPort, UpsertCustomerData } from '../../domain/customer.repository.port';
import { CustomerModel } from './customer.model';

@Injectable()
export class CustomerRepository implements CustomerRepositoryPort {
  constructor(
    @InjectModel(CustomerModel)
    private readonly model: typeof CustomerModel,
  ) {}

  async upsertByEmail(data: UpsertCustomerData): Promise<Customer> {
    const [model] = await this.model.upsert({
      email: data.email,
      fullName: data.fullName,
      phone: data.phone ?? null,
    });
    return this.toDomain(model);
  }

  async findById(id: string): Promise<Customer | null> {
    const model = await this.model.findByPk(id);
    return model ? this.toDomain(model) : null;
  }

  private toDomain(model: CustomerModel): Customer {
    return {
      id: model.id,
      email: model.email,
      fullName: model.fullName,
      phone: model.phone,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    };
  }
}
