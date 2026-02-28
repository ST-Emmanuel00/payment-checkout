import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { TransactionModel } from './persistence/transaction.model';
import { TransactionRepository } from './persistence/transaction.repository';
import { TRANSACTION_REPOSITORY } from '../domain/transaction.repository.port';
import { CreateTransactionUseCase } from '../application/use-cases/create-transaction.use-case';
import { GetTransactionUseCase } from '../application/use-cases/get-transaction.use-case';
import { PayTransactionUseCase } from '../application/use-cases/pay-transaction.use-case';
import { TransactionsService } from '../application/transactions.service';
import { TransactionsController } from './controllers/transactions.controller';
import { WompiService } from '../application/wompi.service';
import { HttpClient } from '../../../shared/helpers/http.client';
import { ProductsModule } from '../../products/infrastructure/products.module';
import { DeliveriesModule } from '../../deliveries/infrastructure/deliveries.module';
import { CustomersModule } from '../../customers/infrastructure/customers.module';
import { PRODUCT_REPOSITORY } from '../../products/domain/product.repository.port';
import { ProductRepository } from '../../products/infrastructure/persistence/product.repository';
import { ProductModel } from '../../products/infrastructure/persistence/product.model';
import { CUSTOMER_REPOSITORY } from '../../customers/domain/customer.repository.port';
import { CustomerRepository } from '../../customers/infrastructure/persistence/customer.repository';
import { CustomerModel } from '../../customers/infrastructure/persistence/customer.model';

@Module({
  imports: [
    SequelizeModule.forFeature([TransactionModel, ProductModel, CustomerModel]),
    DeliveriesModule,
  ],
  controllers: [TransactionsController],
  providers: [
    {
      provide: TRANSACTION_REPOSITORY,
      useClass: TransactionRepository,
    },
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductRepository,
    },
    {
      provide: CUSTOMER_REPOSITORY,
      useClass: CustomerRepository,
    },
    CreateTransactionUseCase,
    GetTransactionUseCase,
    PayTransactionUseCase,
    TransactionsService,
    WompiService,
    HttpClient,
  ],
})
export class TransactionsModule { }
