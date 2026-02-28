import { Test, TestingModule } from '@nestjs/testing';
import { SequelizeModule, getModelToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { ProductRepository } from '../product.repository';
import { ProductModel } from '../product.model';
import { buildDbOptions, resetDatabase } from 'test/integration/db-setup';
import { PRODUCT_REPOSITORY } from 'src/modules/products/domain/product.repository.port';

describe('ProductRepository (integración)', () => {
  let module: TestingModule;
  let repo: ProductRepository;
  let model: typeof ProductModel;
  let sequelize: Sequelize;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        SequelizeModule.forRoot(buildDbOptions()),
        SequelizeModule.forFeature([ProductModel]),
      ],
      providers: [
        ProductRepository,
        { provide: PRODUCT_REPOSITORY, useExisting: ProductRepository },
      ],
    }).compile();

    repo = module.get(ProductRepository);
    model = module.get(getModelToken(ProductModel));
    sequelize = module.get(Sequelize);
    await resetDatabase(sequelize);
  });

  afterAll(async () => module.close());

  afterEach(async () => {
    await model.destroy({ where: {} });
  });

  describe('findAll()', () => {
    it('retorna solo productos con stock > 0', async () => {
      await model.bulkCreate([
        { name: 'Con stock', description: 'desc', price: 100000, stock: 3 },
        { name: 'Sin stock', description: 'desc', price: 200000, stock: 0 },
      ]);

      const result = await repo.findAll();

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Con stock');
      expect(result[0].stock).toBeGreaterThan(0);
    });

    it('retorna arreglo vacío si no hay productos con stock', async () => {
      await model.create({ name: 'Agotado', description: 'desc', price: 100000, stock: 0 });

      const result = await repo.findAll();

      expect(result).toHaveLength(0);
    });
  });

  describe('findById()', () => {
    it('retorna null si el producto no existe', async () => {
      const result = await repo.findById('550e8400-e29b-41d4-a716-446655440099');
      expect(result).toBeNull();
    });

    it('retorna el producto correcto con todos sus campos', async () => {
      const created = await model.create({
        name: 'Laptop Gaming',
        description: 'Alto rendimiento',
        price: 150000000,
        stock: 5,
        imageUrl: 'https://picsum.photos/seed/laptop/600/400',
      });

      const result = await repo.findById(created.id);

      expect(result).not.toBeNull();
      expect(result!.id).toBe(created.id);
      expect(result!.name).toBe('Laptop Gaming');
      expect(result!.price).toBe(150000000);
      expect(result!.stock).toBe(5);
      expect(result!.imageUrl).toBe('https://picsum.photos/seed/laptop/600/400');
    });
  });

  describe('decrementStock()', () => {
    it('reduce el stock en exactamente 1', async () => {
      const created = await model.create({
        name: 'Teléfono',
        description: 'desc',
        price: 50000000,
        stock: 5,
      });

      await repo.decrementStock(created.id);

      const updated = await model.findByPk(created.id);
      expect(updated!.stock).toBe(4);
    });

    it('dos llamadas consecutivas reducen el stock en 2', async () => {
      const created = await model.create({
        name: 'Tablet',
        description: 'desc',
        price: 30000000,
        stock: 10,
      });

      await repo.decrementStock(created.id);
      await repo.decrementStock(created.id);

      const updated = await model.findByPk(created.id);
      expect(updated!.stock).toBe(8);
    });
  });
});
