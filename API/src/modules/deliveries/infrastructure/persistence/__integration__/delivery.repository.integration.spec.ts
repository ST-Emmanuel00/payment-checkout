import { Test, TestingModule } from '@nestjs/testing';
import { SequelizeModule, getModelToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { DeliveryRepository } from '../delivery.repository';
import { DeliveryModel } from '../delivery.model';
import { CustomerModel } from '../../../../customers/infrastructure/persistence/customer.model';
import { ProductModel } from '../../../../products/infrastructure/persistence/product.model';
import { TransactionModel } from '../../../../transactions/infrastructure/persistence/transaction.model';
import { buildDbOptions, resetDatabase } from 'test/integration/db-setup';
import { DELIVERY_REPOSITORY } from 'src/modules/deliveries/domain/delivery.repository.port';

describe('DeliveryRepository (integración)', () => {
  let module: TestingModule;
  let repo: DeliveryRepository;
  let model: typeof DeliveryModel;
  let sequelize: Sequelize;

  let productId: string;
  let customerId: string;
  let transactionId: string;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        SequelizeModule.forRoot(buildDbOptions()),
        SequelizeModule.forFeature([DeliveryModel, TransactionModel, CustomerModel, ProductModel]),
      ],
      providers: [
        DeliveryRepository,
        { provide: DELIVERY_REPOSITORY, useExisting: DeliveryRepository },
      ],
    }).compile();

    repo = module.get(DeliveryRepository);
    model = module.get(getModelToken(DeliveryModel));
    sequelize = module.get(Sequelize);
    await resetDatabase(sequelize);

    const productModel = module.get<typeof ProductModel>(getModelToken(ProductModel));
    const customerModel = module.get<typeof CustomerModel>(getModelToken(CustomerModel));
    const transactionModel = module.get<typeof TransactionModel>(getModelToken(TransactionModel));

    const product = await productModel.create({
      name: 'Laptop', description: 'Gaming', price: 150000000, stock: 5,
    });
    const customer = await customerModel.create({
      email: 'delivery@integration.com', fullName: 'Delivery User',
    });
    const transaction = await transactionModel.create({
      customerId: customer.id,
      productId: product.id,
      amountInCents: 150000000,
      baseFeeCents: 300000,
      deliveryFeeCents: 800000,
      totalInCents: 151100000,
      reference: `TXN-${Date.now()}-delivery`,
      currency: 'COP',
      status: 'APPROVED',
    });

    productId = product.id;
    customerId = customer.id;
    transactionId = transaction.id;
  });

  afterAll(async () => module.close());

  afterEach(async () => {
    await model.destroy({ where: {} });
  });

  describe('create()', () => {
    it('persiste el delivery con status PENDING por defecto', async () => {
      const result = await repo.create({
        transactionId,
        customerId,
        productId,
        address: 'Calle 123 #45-67',
        city: 'Bogotá',
      });

      expect(result.id).toBeDefined();
      expect(result.transactionId).toBe(transactionId);
      expect(result.customerId).toBe(customerId);
      expect(result.productId).toBe(productId);
      expect(result.address).toBe('Calle 123 #45-67');
      expect(result.city).toBe('Bogotá');
      expect(result.status).toBe('PENDING');
    });
  });

  describe('findByTransactionId()', () => {
    it('retorna null si no existe delivery para la transacción', async () => {
      const result = await repo.findByTransactionId('550e8400-e29b-41d4-a716-446655440099');
      expect(result).toBeNull();
    });

    it('retorna el delivery correcto dado un transactionId', async () => {
      await repo.create({
        transactionId,
        customerId,
        productId,
        address: 'Carrera 7 #10-20',
        city: 'Medellín',
      });

      const result = await repo.findByTransactionId(transactionId);

      expect(result).not.toBeNull();
      expect(result!.transactionId).toBe(transactionId);
      expect(result!.city).toBe('Medellín');
    });

    it('incluye la transacción en el resultado de findByTransactionId', async () => {
      await repo.create({
        transactionId,
        customerId,
        productId,
        address: 'Av. El Dorado 92-29',
        city: 'Bogotá',
      });

      const result = await repo.findByTransactionId(transactionId);

      expect(result!.transaction).toBeDefined();
      expect(result!.transaction!.id).toBe(transactionId);
      expect(result!.transaction!.status).toBe('APPROVED');
      expect(result!.transaction!.reference).toMatch(/^TXN-/);
      expect(result!.transaction!.totalInCents).toBe(151100000);
      expect(result!.transaction!.currency).toBe('COP');
    });
  });
});
