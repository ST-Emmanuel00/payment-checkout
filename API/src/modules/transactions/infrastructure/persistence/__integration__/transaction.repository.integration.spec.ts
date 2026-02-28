import { Test, TestingModule } from '@nestjs/testing';
import { SequelizeModule, getModelToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { TransactionRepository } from '../transaction.repository';
import { TransactionModel } from '../transaction.model';
import { CustomerModel } from '../../../../customers/infrastructure/persistence/customer.model';
import { ProductModel } from '../../../../products/infrastructure/persistence/product.model';
import { buildDbOptions, resetDatabase } from 'test/integration/db-setup';
import { TransactionStatus } from 'src/modules/transactions/domain/transaction.entity';
import { TRANSACTION_REPOSITORY } from 'src/modules/transactions/domain/transaction.repository.port';

describe('TransactionRepository (integración)', () => {
  let module: TestingModule;
  let repo: TransactionRepository;
  let model: typeof TransactionModel;
  let sequelize: Sequelize;

  let productId: string;
  let customerId: string;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        SequelizeModule.forRoot(buildDbOptions()),
        SequelizeModule.forFeature([TransactionModel, CustomerModel, ProductModel]),
      ],
      providers: [
        TransactionRepository,
        { provide: TRANSACTION_REPOSITORY, useExisting: TransactionRepository },
      ],
    }).compile();

    repo = module.get(TransactionRepository);
    model = module.get(getModelToken(TransactionModel));
    sequelize = module.get(Sequelize);
    await resetDatabase(sequelize);

    const productModel = module.get<typeof ProductModel>(getModelToken(ProductModel));
    const customerModel = module.get<typeof CustomerModel>(getModelToken(CustomerModel));

    const product = await productModel.create({
      name: 'Laptop', description: 'Gaming', price: 150000000, stock: 5,
    });
    const customer = await customerModel.create({
      email: 'test@integration.com', fullName: 'Test User',
    });

    productId = product.id;
    customerId = customer.id;
  });

  afterAll(async () => module.close());

  afterEach(async () => {
    await model.destroy({ where: {} });
  });

  const baseData = () => ({
    customerId,
    productId,
    amountInCents: 150000000,
    baseFeeCents: 300000,
    deliveryFeeCents: 800000,
    totalInCents: 151100000,
    reference: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    currency: 'COP',
  });

  describe('create()', () => {
    it('persiste la transacción con status PENDING por defecto', async () => {
      const result = await repo.create(baseData());

      expect(result.id).toBeDefined();
      expect(result.status).toBe(TransactionStatus.PENDING);
      expect(result.customerId).toBe(customerId);
      expect(result.productId).toBe(productId);
      expect(result.wompiId).toBeNull();
    });

    it('persiste los montos correctamente', async () => {
      const data = baseData();
      const result = await repo.create(data);

      expect(result.amountInCents).toBe(150000000);
      expect(result.baseFeeCents).toBe(300000);
      expect(result.deliveryFeeCents).toBe(800000);
      expect(result.totalInCents).toBe(151100000);
      expect(result.currency).toBe('COP');
    });

    it('la referencia es UNIQUE — segunda inserción con misma referencia falla', async () => {
      const data = baseData();
      await repo.create(data);

      await expect(repo.create(data)).rejects.toThrow();
    });
  });

  describe('findById()', () => {
    it('retorna null si la transacción no existe', async () => {
      const result = await repo.findById('550e8400-e29b-41d4-a716-446655440099');
      expect(result).toBeNull();
    });

    it('retorna la transacción correcta', async () => {
      const created = await repo.create(baseData());
      const result = await repo.findById(created.id);

      expect(result).not.toBeNull();
      expect(result!.id).toBe(created.id);
      expect(result!.reference).toBe(created.reference);
    });
  });

  describe('update()', () => {
    it('actualiza status y wompiId correctamente', async () => {
      const created = await repo.create(baseData());

      const updated = await repo.update(created.id, {
        wompiId: 'wompi-txn-001',
        status: TransactionStatus.APPROVED,
      });

      expect(updated.status).toBe(TransactionStatus.APPROVED);
      expect(updated.wompiId).toBe('wompi-txn-001');
    });

    it('solo actualiza los campos indicados', async () => {
      const created = await repo.create(baseData());

      const updated = await repo.update(created.id, {
        status: TransactionStatus.DECLINED,
      });

      expect(updated.status).toBe(TransactionStatus.DECLINED);
      expect(updated.totalInCents).toBe(151100000);
    });
  });
});
