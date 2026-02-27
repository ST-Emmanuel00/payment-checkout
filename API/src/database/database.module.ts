import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { ProductModel } from '../modules/products/infrastructure/persistence/product.model';
import { CustomerModel } from '../modules/customers/infrastructure/persistence/customer.model';
import { TransactionModel } from '../modules/transactions/infrastructure/persistence/transaction.model';
import { DeliveryModel } from '../modules/deliveries/infrastructure/persistence/delivery.model';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres',
        host: config.get('DB_HOST', '127.0.0.1'),
        port: parseInt(config.get('DB_PORT', '5433')),
        username: config.get('DB_USERNAME', 'postgres'),
        password: config.get('DB_PASSWORD', 'postgres'),
        database: config.get('DB_DATABASE', 'database_payment_checkout_dev'),
        models: [ProductModel, CustomerModel, TransactionModel, DeliveryModel],
        autoLoadModels: true,
        synchronize: true,
        logging: config.get('NODE_ENV') === 'development' ? console.log : false,
      }),
    }),
  ],
})
export class DatabaseModule {}
