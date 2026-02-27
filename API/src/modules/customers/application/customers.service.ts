import { Injectable } from '@nestjs/common';
import { UpsertCustomerUseCase } from './use-cases/upsert-customer.use-case';
import { UpsertCustomerDto } from './dto/upsert-customer.dto';
import { Customer } from '../domain/customer.entity';
import { Result } from '../../../shared/result/result.type';

@Injectable()
export class CustomersService {
  constructor(private readonly upsertCustomerUseCase: UpsertCustomerUseCase) {}

  upsert(dto: UpsertCustomerDto): Promise<Result<Customer>> {
    return this.upsertCustomerUseCase.execute(dto);
  }
}
