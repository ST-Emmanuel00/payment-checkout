import { Inject, Injectable } from '@nestjs/common';
import type { Customer } from '../../domain/customer.entity';
import { CUSTOMER_REPOSITORY } from '../../domain/customer.repository.port';
import type { CustomerRepositoryPort } from '../../domain/customer.repository.port';
import { UpsertCustomerDto } from '../dto/upsert-customer.dto';
import { Result, ok } from '../../../../shared/result/result.type';

@Injectable()
export class UpsertCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepo: CustomerRepositoryPort,
  ) {}

  async execute(dto: UpsertCustomerDto): Promise<Result<Customer>> {
    const customer = await this.customerRepo.upsertByEmail({
      email: dto.email,
      fullName: dto.fullName,
      phone: dto.phone,
    });
    return ok(customer);
  }
}
