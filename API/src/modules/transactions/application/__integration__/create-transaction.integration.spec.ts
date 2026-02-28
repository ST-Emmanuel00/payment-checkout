import { Test, TestingModule } from '@nestjs/testing';
import { SequelizeModule, getModelToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { CreateTransactionUseCase } from '../use-cases/create-transaction.use-case';
import { TransactionRepository } from '../../infrastructure/persistence/transaction.repository';
import { ProductRepository } from '../../../products/infrastructure/persistence/product.repository';
import { ProductModel } from '../../../products/infrastructure/persistence/product.model';
import { CustomerModel } from '../../../customers/infrastructure/persistence/customer.model';
import { TransactionModel } from '../../infrastructure/persistence/transaction.model';
import { DeliveryModel } from '../../../deliveries/infrastructure/persistence/delivery.model';
import { TRANSACTION_REPOSITORY } from '../../domain/transaction.repository.port';
import { PRODUCT_REPOSITORY } from '../../../products/domain/product.repository.port';
import { TransactionStatus } from '../../domain/transaction.entity';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from '../../../../shared/constants/fees';
import { buildDbOptions, resetDatabase } from 'test/integration/db-setup';

describe('CreateTransactionUseCase (integración)', () => {
  let module: TestingModule;
  let useCase: CreateTransactionUseCase;
  let sequelize: Sequelize;
  let productModel: typeof ProductModel;
  let customerModel: typeof CustomerModel;
  let transactionModel: typeof TransactionModel;

  let customerId: string;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        SequelizeModule.forRoot(buildDbOptions()),
        SequelizeModule.forFeature([ProductModel, CustomerModel, TransactionModel, DeliveryModel]),
      ],
      providers: [
        ProductRepository,
        { provide: PRODUCT_REPOSITORY, useExisting: ProductRepository },
        TransactionRepository,
        { provide: TRANSACTION_REPOSITORY, useExisting: TransactionRepository },
        CreateTransactionUseCase,
      ],
    }).compile();

    useCase = module.get(CreateTransactionUseCase);
    sequelize = module.get(Sequelize);
    productModel = module.get<typeof ProductModel>(getModelToken(ProductModel));
    customerModel = module.get<typeof CustomerModel>(getModelToken(CustomerModel));
    transactionModel = module.get<typeof TransactionModel>(getModelToken(TransactionModel));

    await resetDatabase(sequelize);

    const customer = await customerModel.create({
      email: 'create-txn@integration.com',
      fullName: 'Integration User',
    });
    customerId = customer.id;
  });

  afterAll(async () => module.close());

  afterEach(async () => {
    await transactionModel.destroy({ where: {} });
    await productModel.destroy({ where: {} });
  });

  it('retorna PRODUCT_NOT_FOUND si el producto no existe en DB', async () => {
    const result = await useCase.execute({
      customerId,
      productId: '550e8400-e29b-41d4-a716-446655440099',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('PRODUCT_NOT_FOUND');
    }
  });

  it('retorna OUT_OF_STOCK si el stock es 0 en DB', async () => {
    const product = await productModel.create({
      name: 'Agotado', description: 'desc', price: 100000, stock: 0,
    });

    const result = await useCase.execute({ customerId, productId: product.id });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('OUT_OF_STOCK');
    }
  });

  it('crea la transacción con status PENDING y montos correctos', async () => {
    const product = await productModel.create({
      name: 'Laptop', description: 'Gaming', price: 150000000, stock: 5,
    });

    const result = await useCase.execute({ customerId, productId: product.id });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe(TransactionStatus.PENDING);
      expect(result.data.amountInCents).toBe(150000000);
      expect(result.data.baseFeeCents).toBe(BASE_FEE_CENTS);
      expect(result.data.deliveryFeeCents).toBe(DELIVERY_FEE_CENTS);
      expect(result.data.totalInCents).toBe(150000000 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS);
      expect(result.data.reference).toMatch(/^TXN-/);
      expect(result.data.wompiId).toBeNull();
    }
  });

  it('la referencia generada es única para cada transacción', async () => {
    const product = await productModel.create({
      name: 'Tablet', description: 'desc', price: 50000000, stock: 10,
    });

    const result1 = await useCase.execute({ customerId, productId: product.id });
    const result2 = await useCase.execute({ customerId, productId: product.id });

    expect(result1.success).toBe(true);
    expect(result2.success).toBe(true);
    if (result1.success && result2.success) {
      expect(result1.data.reference).not.toBe(result2.data.reference);
    }
  });
});
