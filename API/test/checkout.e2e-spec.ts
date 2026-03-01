import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import request = require('supertest');

// Controllers
import { ProductsController } from '../src/modules/products/infrastructure/controllers/products.controller';
import { CustomersController } from '../src/modules/customers/infrastructure/controllers/customers.controller';
import { TransactionsController } from '../src/modules/transactions/infrastructure/controllers/transactions.controller';
import { DeliveriesController } from '../src/modules/deliveries/infrastructure/controllers/deliveries.controller';
import { HealthController } from '../src/shared/controllers/health.controller';

// Services
import { ProductsService } from '../src/modules/products/application/products.service';
import { CustomersService } from '../src/modules/customers/application/customers.service';
import { TransactionsService } from '../src/modules/transactions/application/transactions.service';
import { DeliveriesService } from '../src/modules/deliveries/application/deliveries.service';

// Use cases
import { GetProductsUseCase } from '../src/modules/products/application/use-cases/get-products.use-case';
import { GetProductByIdUseCase } from '../src/modules/products/application/use-cases/get-product-by-id.use-case';
import { UpdateStockUseCase } from '../src/modules/products/application/use-cases/update-stock.use-case';
import { UpsertCustomerUseCase } from '../src/modules/customers/application/use-cases/upsert-customer.use-case';
import { CreateTransactionUseCase } from '../src/modules/transactions/application/use-cases/create-transaction.use-case';
import { GetTransactionUseCase } from '../src/modules/transactions/application/use-cases/get-transaction.use-case';
import { PayTransactionUseCase } from '../src/modules/transactions/application/use-cases/pay-transaction.use-case';
import { GetDeliveryUseCase } from '../src/modules/deliveries/application/use-cases/get-delivery.use-case';

// Repository tokens
import { PRODUCT_REPOSITORY } from '../src/modules/products/domain/product.repository.port';
import { CUSTOMER_REPOSITORY } from '../src/modules/customers/domain/customer.repository.port';
import { TRANSACTION_REPOSITORY } from '../src/modules/transactions/domain/transaction.repository.port';
import { DELIVERY_REPOSITORY } from '../src/modules/deliveries/domain/delivery.repository.port';

// WompiService
import { WompiService } from '../src/modules/transactions/infrastructure/services/wompi.service';

// Shared
import { HttpExceptionFilter } from '../src/shared/filters/http-exception.filter';
import { TransformInterceptor } from '../src/shared/interceptors/transform.interceptor';

// ─── IDs compartidos entre pasos ──────────────────────────────────────────────
const PRODUCT_ID   = '550e8400-e29b-41d4-a716-446655440001';
const CUSTOMER_ID  = '550e8400-e29b-41d4-a716-446655440002';
const TXN_ID       = '550e8400-e29b-41d4-a716-446655440003';
const DELIVERY_ID  = '550e8400-e29b-41d4-a716-446655440004';

// ─── Datos de dominio ──────────────────────────────────────────────────────────
const mockProduct = {
  id: PRODUCT_ID,
  name: 'Laptop Gaming',
  description: 'Laptop de alto rendimiento',
  price: 150000000,
  imageUrl: 'https://picsum.photos/seed/laptop/600/400',
  stock: 5,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

const mockCustomer = {
  id: CUSTOMER_ID,
  email: 'juan@ejemplo.com',
  fullName: 'Juan Pérez',
  phone: '+573001234567',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

const mockTransactionPending = {
  id: TXN_ID,
  customerId: CUSTOMER_ID,
  productId: PRODUCT_ID,
  wompiId: null,
  status: 'PENDING',
  amountInCents: 150000000,
  baseFeeCents: 300000,
  deliveryFeeCents: 800000,
  totalInCents: 151100000,
  currency: 'COP',
  reference: 'TXN-1234567890-abc123',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

const mockTransactionApproved = {
  ...mockTransactionPending,
  wompiId: 'wompi-txn-approved-001',
  status: 'APPROVED',
};

const mockDelivery = {
  id: DELIVERY_ID,
  transactionId: TXN_ID,
  customerId: CUSTOMER_ID,
  productId: PRODUCT_ID,
  address: 'Calle 123 #45-67',
  city: 'Bogotá',
  status: 'PENDING',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

// ─── Mocks de repositorios ─────────────────────────────────────────────────────
const mockProductRepo = {
  findAll:        jest.fn().mockResolvedValue([mockProduct]),
  findById:       jest.fn().mockResolvedValue(mockProduct),
  decrementStock: jest.fn().mockResolvedValue(undefined),
};

const mockCustomerRepo = {
  upsertByEmail: jest.fn().mockResolvedValue(mockCustomer),
  findById:      jest.fn().mockResolvedValue(mockCustomer),
};

const mockTransactionRepo = {
  create:   jest.fn().mockResolvedValue(mockTransactionPending),
  findById: jest.fn().mockResolvedValue(mockTransactionPending),
  update:   jest.fn().mockResolvedValue(mockTransactionApproved),
};

const mockDeliveryRepo = {
  create:               jest.fn().mockResolvedValue(mockDelivery),
  findByTransactionId:  jest.fn().mockResolvedValue(mockDelivery),
};

const mockWompiService = {
  processPayment: jest.fn().mockResolvedValue({
    success: true,
    data: { wompiId: 'wompi-txn-approved-001', status: 'APPROVED' },
  }),
};

// ──────────────────────────────────────────────────────────────────────────────

describe('Checkout Flow (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true })],
      controllers: [
        ProductsController,
        CustomersController,
        TransactionsController,
        DeliveriesController,
        HealthController,
      ],
      providers: [
        // Products
        ProductsService,
        GetProductsUseCase,
        GetProductByIdUseCase,
        UpdateStockUseCase,
        { provide: PRODUCT_REPOSITORY, useValue: mockProductRepo },

        // Customers
        CustomersService,
        UpsertCustomerUseCase,
        { provide: CUSTOMER_REPOSITORY, useValue: mockCustomerRepo },

        // Transactions
        TransactionsService,
        CreateTransactionUseCase,
        GetTransactionUseCase,
        PayTransactionUseCase,
        { provide: TRANSACTION_REPOSITORY, useValue: mockTransactionRepo },
        { provide: WompiService, useValue: mockWompiService },

        // Deliveries
        DeliveriesService,
        GetDeliveryUseCase,
        { provide: DELIVERY_REPOSITORY, useValue: mockDeliveryRepo },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/test');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformInterceptor());

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // ── Paso 1: Listar productos ───────────────────────────────────────────────
  describe('Paso 1 — GET /products', () => {
    it('debe retornar lista de productos con stock disponible', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/test/products')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeGreaterThan(0);

      const product = res.body.data[0];
      expect(product.id).toBe(PRODUCT_ID);
      expect(product.name).toBe('Laptop Gaming');
      expect(product.stock).toBeGreaterThan(0);
      expect(product.price).toBe(150000000);
    });
  });

  // ── Paso 2: Crear cliente ──────────────────────────────────────────────────
  describe('Paso 2 — POST /customers', () => {
    it('debe crear o actualizar un cliente por email', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/test/customers')
        .send({ email: 'juan@ejemplo.com', fullName: 'Juan Pérez', phone: '+573001234567' })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(CUSTOMER_ID);
      expect(res.body.data.email).toBe('juan@ejemplo.com');
      expect(res.body.data.fullName).toBe('Juan Pérez');
    });

    it('debe rechazar email inválido con 400', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/test/customers')
        .send({ email: 'no-es-un-email', fullName: 'Test' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('debe rechazar teléfono con letras con 400', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/test/customers')
        .send({ email: 'test@test.com', fullName: 'Test', phone: 'abc123' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ── Paso 3: Crear transacción ──────────────────────────────────────────────
  describe('Paso 3 — POST /transactions', () => {
    it('debe crear una transacción en estado PENDING', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/test/transactions')
        .send({ customerId: CUSTOMER_ID, productId: PRODUCT_ID })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(TXN_ID);
      expect(res.body.data.status).toBe('PENDING');
      expect(res.body.data.customerId).toBe(CUSTOMER_ID);
      expect(res.body.data.productId).toBe(PRODUCT_ID);
      expect(res.body.data.totalInCents).toBe(151100000);
    });

    it('debe rechazar si faltan campos requeridos', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/test/transactions')
        .send({ customerId: CUSTOMER_ID })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ── Paso 4: Obtener transacción ────────────────────────────────────────────
  describe('Paso 4 — GET /transactions/:id', () => {
    it('debe retornar la transacción en estado PENDING', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/test/transactions/${TXN_ID}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(TXN_ID);
      expect(res.body.data.status).toBe('PENDING');
      expect(res.body.data.wompiId).toBeNull();
      expect(res.body.meta.timestamp).toBeDefined();
    });

    it('debe retornar 404 si la transacción no existe', async () => {
      mockTransactionRepo.findById.mockResolvedValueOnce(null);

      const res = await request(app.getHttpServer())
        .get(`/api/test/transactions/${TXN_ID}`)
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('TRANSACTION_NOT_FOUND');
    });
  });

  // ── Paso 5: Confirmar pago ─────────────────────────────────────────────────
  describe('Paso 5 — POST /transactions/:id/pay', () => {
    const payload = {
      number: '4242424242424242',
      cvc: '123',
      expMonth: '12',
      expYear: '29',
      cardHolder: 'Juan Pérez',
      email: 'juan@ejemplo.com',
      address: 'Calle 123 #45-67',
      city: 'Bogotá',
    };

    it('debe procesar el pago y retornar la transacción APPROVED', async () => {
      mockTransactionRepo.findById.mockResolvedValueOnce(mockTransactionPending);

      const res = await request(app.getHttpServer())
        .post(`/api/test/transactions/${TXN_ID}/pay`)
        .send(payload)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(TXN_ID);
      expect(res.body.data.status).toBe('APPROVED');
      expect(res.body.data.wompiId).toBe('wompi-txn-approved-001');

      expect(mockWompiService.processPayment).toHaveBeenCalledWith(
        expect.objectContaining({
          number: '4242424242424242',
          email: 'juan@ejemplo.com',
          reference: mockTransactionPending.reference,
          totalInCents: mockTransactionPending.totalInCents,
        }),
      );
      expect(mockProductRepo.decrementStock).toHaveBeenCalledWith(PRODUCT_ID);
      expect(mockDeliveryRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ transactionId: TXN_ID, city: 'Bogotá' }),
      );
    });

    it('debe rechazar pago si la transacción ya fue procesada', async () => {
      mockTransactionRepo.findById.mockResolvedValueOnce(mockTransactionApproved);

      const res = await request(app.getHttpServer())
        .post(`/api/test/transactions/${TXN_ID}/pay`)
        .send(payload)
        .expect(422);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('ALREADY_PROCESSED');
    });

    it('debe rechazar payload inválido con 400', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/test/transactions/${TXN_ID}/pay`)
        .send({ number: '4242', cvc: '123' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ── Health check ───────────────────────────────────────────────────────────
  describe('Health — GET /health', () => {
    it('debe retornar status ok', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/test/health')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ok');
    });
  });
});
