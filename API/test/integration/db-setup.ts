import { SequelizeModuleOptions } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { ProductModel } from 'src/modules/products/infrastructure/persistence/product.model';
import { CustomerModel } from 'src/modules/customers/infrastructure/persistence/customer.model';
import { TransactionModel } from 'src/modules/transactions/infrastructure/persistence/transaction.model';
import { DeliveryModel } from 'src/modules/deliveries/infrastructure/persistence/delivery.model';

export const ALL_MODELS = [ProductModel, CustomerModel, TransactionModel, DeliveryModel];

export function buildDbOptions(): SequelizeModuleOptions {
  const ssl = process.env.DB_SSL === 'true';
  return {
    dialect: 'postgres',
    host: '127.0.0.1',
    port: 5433,
    username: 'postgres',
    password: 'postgres',
    database: 'database_payment_checkout_dev',
    logging: false,
    models: ALL_MODELS,
    ...(ssl && { dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } }),
  };
}

/**
 * Resetea el esquema público y crea todas las tablas desde cero.
 * Llámalo en beforeAll de cada suite de integración.
 */
export async function resetDatabase(sequelize: Sequelize): Promise<void> {
  await sequelize.query('DROP SCHEMA IF EXISTS public CASCADE');
  await sequelize.query('CREATE SCHEMA public');
  await sequelize.sync();
}
