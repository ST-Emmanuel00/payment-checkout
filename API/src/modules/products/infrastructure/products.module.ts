import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ProductModel } from './persistence/product.model';
import { ProductRepository } from './persistence/product.repository';
import { PRODUCT_REPOSITORY } from '../domain/product.repository.port';
import { GetProductsUseCase } from '../application/use-cases/get-products.use-case';
import { GetProductByIdUseCase } from '../application/use-cases/get-product-by-id.use-case';
import { UpdateStockUseCase } from '../application/use-cases/update-stock.use-case';
import { ProductsService } from '../application/products.service';
import { ProductsController } from './controllers/products.controller';
import { ProductsSeeder } from '../../../database/seeders/products.seeder';

@Module({
  imports: [SequelizeModule.forFeature([ProductModel])],
  controllers: [ProductsController],
  providers: [
    {
      provide: PRODUCT_REPOSITORY,
      useClass: ProductRepository,
    },
    GetProductsUseCase,
    GetProductByIdUseCase,
    UpdateStockUseCase,
    ProductsService,
    ProductsSeeder,
  ],
  exports: [ProductsService],
})
export class ProductsModule {}
