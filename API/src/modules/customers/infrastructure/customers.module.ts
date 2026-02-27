import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CustomerModel } from './persistence/customer.model';
import { CustomerRepository } from './persistence/customer.repository';
import { CUSTOMER_REPOSITORY } from '../domain/customer.repository.port';
import { UpsertCustomerUseCase } from '../application/use-cases/upsert-customer.use-case';
import { CustomersService } from '../application/customers.service';
import { CustomersController } from './controllers/customers.controller';

@Module({
  imports: [SequelizeModule.forFeature([CustomerModel])],
  controllers: [CustomersController],
  providers: [
    {
      provide: CUSTOMER_REPOSITORY,
      useClass: CustomerRepository,
    },
    UpsertCustomerUseCase,
    CustomersService,
  ],
  exports: [CustomersService],
})
export class CustomersModule {}
