import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Product } from '../../domain/product.entity';
import { ProductRepositoryPort } from '../../domain/product.repository.port';
import { ProductModel } from './product.model';

@Injectable()
export class ProductRepository implements ProductRepositoryPort {
  constructor(
    @InjectModel(ProductModel)
    private readonly model: typeof ProductModel,
  ) {}

  async findAll(): Promise<Product[]> {
    const models = await this.model.findAll({ where: { stock: { [Op.gt]: 0 } } });
    return models.map(this.toDomain);
  }

  async findById(id: string): Promise<Product | null> {
    const model = await this.model.findByPk(id);
    return model ? this.toDomain(model) : null;
  }

  async decrementStock(id: string): Promise<void> {
    await this.model.decrement('stock', { by: 1, where: { id } });
  }

  private toDomain(model: ProductModel): Product {
    return {
      id: model.id,
      name: model.name,
      description: model.description,
      price: model.price,
      imageUrl: model.imageUrl,
      stock: model.stock,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
    };
  }
}
