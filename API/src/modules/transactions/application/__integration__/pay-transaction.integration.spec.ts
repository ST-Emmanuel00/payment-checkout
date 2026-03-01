import { Test, TestingModule } from '@nestjs/testing';
import { SequelizeModule, getModelToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { PayTransactionUseCase } from '../use-cases/pay-transaction.use-case';
import { TransactionRepository } from '../../infrastructure/persistence/transaction.repository';
import { ProductRepository } from '../../../products/infrastructure/persistence/product.repository';
import { CustomerRepository } from '../../../customers/infrastructure/persistence/customer.repository';
import { DeliveryRepository } from '../../../deliveries/infrastructure/persistence/delivery.repository';
import { WompiService } from '../../infrastructure/services/wompi.service';
import { ProductModel } from '../../../products/infrastructure/persistence/product.model';
import { CustomerModel } from '../../../customers/infrastructure/persistence/customer.model';
import { TransactionModel } from '../../infrastructure/persistence/transaction.model';
import { DeliveryModel } from '../../../deliveries/infrastructure/persistence/delivery.model';
import { TRANSACTION_REPOSITORY } from '../../domain/transaction.repository.port';
import { PRODUCT_REPOSITORY } from '../../../products/domain/product.repository.port';
import { CUSTOMER_REPOSITORY } from '../../../customers/domain/customer.repository.port';
import { DELIVERY_REPOSITORY } from '../../../deliveries/domain/delivery.repository.port';
import { TransactionStatus } from '../../domain/transaction.entity';
import { AppError } from '../../../../shared/errors/app.error';
import { buildDbOptions, resetDatabase } from 'test/integration/db-setup';

const mockWompiService = {
  processPayment: jest.fn(),
};

const payPayload = {
  number: '4242424242424242',
  cvc: '123',
  expMonth: '12',
  expYear: '29',
  cardHolder: 'Test User',
  email: 'test@integration.com',
  address: 'Calle 123 #45-67',
  city: 'Bogotá',
};

describe('PayTransactionUseCase (integración)', () => {
  let module: TestingModule;
  let useCase: PayTransactionUseCase;
  let sequelize: Sequelize;
  let productModel: typeof ProductModel;
  let customerModel: typeof CustomerModel;
  let transactionModel: typeof TransactionModel;
  let deliveryModel: typeof DeliveryModel;

  let productId: string;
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
        CustomerRepository,
        { provide: CUSTOMER_REPOSITORY, useExisting: CustomerRepository },
        TransactionRepository,
        { provide: TRANSACTION_REPOSITORY, useExisting: TransactionRepository },
        DeliveryRepository,
        { provide: DELIVERY_REPOSITORY, useExisting: DeliveryRepository },
        { provide: WompiService, useValue: mockWompiService },
        PayTransactionUseCase,
      ],
    }).compile();

    useCase = module.get(PayTransactionUseCase);
    sequelize = module.get(Sequelize);
    productModel = module.get<typeof ProductModel>(getModelToken(ProductModel));
    customerModel = module.get<typeof CustomerModel>(getModelToken(CustomerModel));
    transactionModel = module.get<typeof TransactionModel>(getModelToken(TransactionModel));
    deliveryModel = module.get<typeof DeliveryModel>(getModelToken(DeliveryModel));

    await resetDatabase(sequelize);

    const product = await productModel.create({
      name: 'Laptop', description: 'Gaming', price: 150000000, stock: 5,
    });
    const customer = await customerModel.create({
      email: 'pay-txn@integration.com', fullName: 'Pay User',
    });

    productId = product.id;
    customerId = customer.id;
  });

  afterAll(async () => module.close());

  afterEach(async () => {
    jest.clearAllMocks();
    await deliveryModel.destroy({ where: {} });
    await transactionModel.destroy({ where: {} });
  });

  async function createPendingTransaction(): Promise<string> {
    const txn = await transactionModel.create({
      customerId,
      productId,
      amountInCents: 150000000,
      baseFeeCents: 300000,
      deliveryFeeCents: 800000,
      totalInCents: 151100000,
      reference: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      currency: 'COP',
      status: 'PENDING',
    });
    return txn.id;
  }

  it('retorna TRANSACTION_NOT_FOUND si la transacción no existe', async () => {
    const result = await useCase.execute(
      '550e8400-e29b-41d4-a716-446655440099',
      payPayload,
    );

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('TRANSACTION_NOT_FOUND');
  });

  it('retorna ALREADY_PROCESSED si la transacción ya está APPROVED', async () => {
    const txnId = await createPendingTransaction();
    await transactionModel.update({ status: 'APPROVED' }, { where: { id: txnId } });

    const result = await useCase.execute(txnId, payPayload);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('ALREADY_PROCESSED');
  });

  it('pago APPROVED → actualiza status, decrementa stock y crea delivery', async () => {
    mockWompiService.processPayment.mockResolvedValue({
      success: true,
      data: { wompiId: 'wompi-ok-001', status: TransactionStatus.APPROVED },
    });

    const txnId = await createPendingTransaction();
    const stockAntes = (await productModel.findByPk(productId))!.stock;

    const result = await useCase.execute(txnId, payPayload);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe(TransactionStatus.APPROVED);
      expect(result.data.wompiId).toBe('wompi-ok-001');
    }

    const stockDespues = (await productModel.findByPk(productId))!.stock;
    expect(stockDespues).toBe(stockAntes - 1);

    const delivery = await deliveryModel.findOne({ where: { transactionId: txnId } });
    expect(delivery).not.toBeNull();
    expect(delivery!.city).toBe('Bogotá');
    expect(delivery!.address).toBe('Calle 123 #45-67');
    expect(delivery!.status).toBe('PENDING');
  });

  it('pago DECLINED → actualiza status, NO decrementa stock, NO crea delivery', async () => {
    mockWompiService.processPayment.mockResolvedValue({
      success: true,
      data: { wompiId: 'wompi-decline-001', status: TransactionStatus.DECLINED },
    });

    const txnId = await createPendingTransaction();
    const stockAntes = (await productModel.findByPk(productId))!.stock;

    const result = await useCase.execute(txnId, payPayload);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe(TransactionStatus.DECLINED);
    }

    const stockDespues = (await productModel.findByPk(productId))!.stock;
    expect(stockDespues).toBe(stockAntes);

    const delivery = await deliveryModel.findOne({ where: { transactionId: txnId } });
    expect(delivery).toBeNull();
  });

  it('error en Wompi → retorna el error sin modificar DB', async () => {
    mockWompiService.processPayment.mockResolvedValue({
      success: false,
      error: new AppError('PAYMENT_FAILED', 'Error en pasarela'),
    });

    const txnId = await createPendingTransaction();
    const stockAntes = (await productModel.findByPk(productId))!.stock;

    const result = await useCase.execute(txnId, payPayload);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.code).toBe('PAYMENT_FAILED');

    const txnDespues = await transactionModel.findByPk(txnId);
    expect(txnDespues!.status).toBe('PENDING');

    const stockDespues = (await productModel.findByPk(productId))!.stock;
    expect(stockDespues).toBe(stockAntes);
  });
});
