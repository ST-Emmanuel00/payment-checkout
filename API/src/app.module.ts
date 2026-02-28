import { Module } from '@nestjs/common';
import { HealthController } from './shared/controllers/health.controller';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module';
import { ProductsModule } from './modules/products/infrastructure/products.module';
import { CustomersModule } from './modules/customers/infrastructure/customers.module';
import { TransactionsModule } from './modules/transactions/infrastructure/transactions.module';
import { DeliveriesModule } from './modules/deliveries/infrastructure/deliveries.module';

@Module({
  controllers: [HealthController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    DatabaseModule,
    ProductsModule,
    CustomersModule,
    TransactionsModule,
    DeliveriesModule,
  ],
})
export class AppModule {}
