import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ProductModel } from '../../modules/products/infrastructure/persistence/product.model';

const SEED_PRODUCTS = [
  {
    name: 'Laptop Pro 15"',
    description: 'Laptop de alto rendimiento con procesador Intel Core i9, 32GB RAM y SSD 1TB.',
    price: 450000000, // $4,500,000 COP en centavos
    imageUrl: 'https://picsum.photos/seed/laptop/600/400',
    stock: 10,
  },
  {
    name: 'Auriculares Inalámbricos',
    description: 'Auriculares bluetooth con cancelación de ruido activa y 30h de batería.',
    price: 35000000, // $350,000 COP en centavos
    imageUrl: 'https://picsum.photos/seed/headphones/600/400',
    stock: 25,
  },
  {
    name: 'Smartwatch Serie X',
    description: 'Reloj inteligente con monitor de salud, GPS integrado y pantalla AMOLED.',
    price: 80000000, // $800,000 COP en centavos
    imageUrl: 'https://picsum.photos/seed/watch/600/400',
    stock: 15,
  },
];

@Injectable()
export class ProductsSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(ProductsSeeder.name);

  constructor(
    @InjectModel(ProductModel)
    private readonly productModel: typeof ProductModel,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const count = await this.productModel.count();
    if (count === 0) {
      await this.productModel.bulkCreate(SEED_PRODUCTS);
      this.logger.log(`Seeded ${SEED_PRODUCTS.length} products successfully`);
    }
  }
}
