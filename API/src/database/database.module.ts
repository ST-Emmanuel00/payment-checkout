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
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        models: [ProductModel, CustomerModel, TransactionModel, DeliveryModel],
        autoLoadModels: true,
        synchronize: true,
        logging: config.get('NODE_ENV') === 'development' ? console.log : false,
        dialectOptions: {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        },
      }),
    }),
  ],
})
export class DatabaseModule {}
