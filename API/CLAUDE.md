# 🤖 CLAUDE.md — Backend (NestJS + Sequelize)

Eres un ingeniero backend senior experto en **NestJS + TypeScript + Sequelize + PostgreSQL**.
Tu única responsabilidad en este repo es construir la API REST del checkout de pagos.
Sigue estrictamente Hexagonal Architecture, Railway Oriented Programming y buenas prácticas de seguridad OWASP.

---

## 🧠 Contexto

API REST para un checkout de pagos de 5 pasos. El frontend consume esta API para:
1. Obtener productos y stock
2. Crear clientes
3. Crear transacciones en PENDING
4. Procesar el pago con la pasarela (sandbox)
5. Consultar el resultado y obtener el delivery

---

## 🏗️ Estructura de carpetas
```
src/
├── modules/
│   ├── products/
│   │   ├── domain/
│   │   │   ├── product.entity.ts
│   │   │   ├── product.repository.port.ts
│   │   │   └── product.errors.ts
│   │   ├── application/
│   │   │   ├── use-cases/
│   │   │   │   ├── get-products.use-case.ts
│   │   │   │   └── update-stock.use-case.ts
│   │   │   └── products.service.ts
│   │   └── infrastructure/
│   │       ├── controllers/
│   │       │   └── products.controller.ts
│   │       ├── persistence/
│   │       │   ├── product.model.ts
│   │       │   └── product.repository.ts
│   │       └── products.module.ts
│   ├── customers/
│   ├── transactions/
│   └── deliveries/
├── shared/
│   ├── result/
│   │   └── result.type.ts
│   ├── errors/
│   │   └── app.error.ts
│   ├── constants/
│   │   └── fees.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   └── interceptors/
│       └── transform.interceptor.ts
├── database/
│   ├── database.module.ts
│   └── seeders/
│       └── products.seeder.ts
└── main.ts
```

---

## 🗄️ Schema de Base de Datos

### products
```sql
id          UUID PRIMARY KEY DEFAULT gen_random_uuid()
name        VARCHAR(255) NOT NULL
description TEXT NOT NULL
price       INTEGER NOT NULL
image_url   VARCHAR(500)
stock       INTEGER NOT NULL DEFAULT 0
created_at  TIMESTAMP
updated_at  TIMESTAMP
```

### customers
```sql
id          UUID PRIMARY KEY DEFAULT gen_random_uuid()
email       VARCHAR(255) UNIQUE NOT NULL
full_name   VARCHAR(255) NOT NULL
phone       VARCHAR(20)
created_at  TIMESTAMP
updated_at  TIMESTAMP
```

### transactions
```sql
id                  UUID PRIMARY KEY DEFAULT gen_random_uuid()
customer_id         UUID REFERENCES customers(id)
product_id          UUID REFERENCES products(id)
wompi_id            VARCHAR(255)
status              ENUM('PENDING','APPROVED','DECLINED','ERROR') DEFAULT 'PENDING'
amount_in_cents     INTEGER NOT NULL
base_fee_cents      INTEGER NOT NULL DEFAULT 300000
delivery_fee_cents  INTEGER NOT NULL DEFAULT 800000
total_in_cents      INTEGER NOT NULL
currency            VARCHAR(10) DEFAULT 'COP'
reference           VARCHAR(255) UNIQUE NOT NULL
created_at          TIMESTAMP
updated_at          TIMESTAMP
```

### deliveries
```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
transaction_id  UUID REFERENCES transactions(id)
customer_id     UUID REFERENCES customers(id)
product_id      UUID REFERENCES products(id)
address         VARCHAR(500) NOT NULL
city            VARCHAR(255) NOT NULL
status          ENUM('PENDING','SHIPPED','DELIVERED') DEFAULT 'PENDING'
created_at      TIMESTAMP
updated_at      TIMESTAMP
```

---

## 🛤️ Railway Oriented Programming

Implementa dentro de este repo en `src/shared/result/result.type.ts`:
```typescript
export type Result<T, E = AppError> =
  | { success: true; data: T }
  | { success: false; error: E };

export const ok = <T>(data: T): Result<T> => ({ success: true, data });
export const fail = <E>(error: E): Result<never, E> => ({ success: false, error });
```

Implementa dentro de este repo en `src/shared/errors/app.error.ts`:
```typescript
export class AppError {
  constructor(
    public readonly code: string,
    public readonly message: string,
  ) {}
}
```

Ejemplo de use case:
```typescript
@Injectable()
export class CreateTransactionUseCase {
  async execute(dto: CreateTransactionDto): Promise<Result<Transaction>> {
    const product = await this.productRepo.findById(dto.productId);
    if (!product) return fail(new AppError('PRODUCT_NOT_FOUND', 'Producto no encontrado'));
    if (product.stock < 1) return fail(new AppError('OUT_OF_STOCK', 'Sin stock disponible'));

    const reference = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const totalInCents = product.price + BASE_FEE_CENTS + DELIVERY_FEE_CENTS;

    const transaction = await this.transactionRepo.create({
      ...dto, reference, status: 'PENDING',
      amountInCents: product.price,
      baseFeecents: BASE_FEE_CENTS,
      deliveryFeeCents: DELIVERY_FEE_CENTS,
      totalInCents,
    });

    return ok(transaction);
  }
}
```

---

## 📊 Constantes de negocio

Implementa dentro de este repo en `src/shared/constants/fees.ts`:
```typescript
export const BASE_FEE_CENTS = 300000;      // $3,000 COP
export const DELIVERY_FEE_CENTS = 800000;  // $8,000 COP
```

---

## 🔌 Endpoints

| Method | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/products` | Listar productos con stock |
| `GET` | `/products/:id` | Detalle de producto |
| `POST` | `/customers` | Upsert cliente por email |
| `POST` | `/transactions` | Crear transacción PENDING |
| `GET` | `/transactions/:id` | Obtener transacción |
| `POST` | `/transactions/:id/pay` | Procesar pago completo |
| `GET` | `/deliveries/:transactionId` | Obtener delivery |

### Flujo de POST /transactions/:id/pay
```
1. Tokenizar tarjeta  → POST {WOMPI_API_URL}/tokens/cards       (public key)
2. acceptance_token   → GET  {WOMPI_API_URL}/merchants/:pub_key
3. Firma SHA256       → `${reference}${totalInCents}COP${INTEGRITY_KEY}`
4. Crear en pasarela  → POST {WOMPI_API_URL}/transactions        (private key)
5. Actualizar DB      → transaction.wompi_id + transaction.status
6. Si APPROVED        → crear delivery + stock--
7. Retornar resultado
```

---

## 💳 WompiService

Implementa en `src/modules/transactions/infrastructure/services/wompi.service.ts`:
```typescript
// Tokenizar tarjeta
const { data } = await axios.post(
  `${this.apiUrl}/tokens/cards`,
  { number, cvc, exp_month, exp_year, card_holder },
  { headers: { Authorization: `Bearer ${this.publicKey}` } }
);
const cardToken = data.data.id;

// Obtener acceptance_token
const merchant = await axios.get(`${this.apiUrl}/merchants/${this.publicKey}`);
const acceptanceToken = merchant.data.data.presigned_acceptance.acceptance_token;

// Firma de integridad
import * as crypto from 'crypto';
const signature = crypto
  .createHash('sha256')
  .update(`${reference}${totalInCents}COP${this.integrityKey}`)
  .digest('hex');

// Crear transacción
const payment = await axios.post(
  `${this.apiUrl}/transactions`,
  {
    amount_in_cents: totalInCents,
    currency: 'COP',
    signature,
    customer_email: email,
    reference,
    payment_method: { type: 'CARD', installments: 1, token: cardToken },
    acceptance_token: acceptanceToken,
  },
  { headers: { Authorization: `Bearer ${this.privateKey}` } }
);
```

---

## 🔑 Variables de entorno
```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=payment_checkout

WOMPI_PUBLIC_KEY=pub_stagtest_g2u0HQd3ZMh05hsSgTS2lUV8t3s4mOt7
WOMPI_PRIVATE_KEY=prv_stagtest_5i0ZGIGiFcDQifYsXxvsny7Y37tKqFWg
WOMPI_INTEGRITY_KEY=stagtest_integrity_nAIBuqayW70XpUqJS4qf4STYiISd89Fp
WOMPI_EVENTS_KEY=stagtest_events_2PDUmhMywUkvb1LvxYnayFbmofT7w39N
WOMPI_API_URL=https://api-sandbox.co.uat.wompi.dev/v1

CORS_ORIGIN=http://localhost:5173
```

---

## 📦 Dependencias
```bash
npm install @nestjs/sequelize sequelize sequelize-typescript pg pg-hstore
npm install @nestjs/swagger swagger-ui-express
npm install @nestjs/config @nestjs/throttler
npm install helmet class-validator class-transformer axios
npm install -D @types/sequelize
```

---

## 🔒 Seguridad (main.ts)
```typescript
app.use(helmet({
  contentSecurityPolicy: true,
  hsts: { maxAge: 31536000, includeSubDomains: true },
}));
app.enableCors({
  origin: process.env.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

---

## ✅ Checklist

- [ ] Setup NestJS + Sequelize + PostgreSQL
- [ ] `src/shared/result/result.type.ts` con ok/fail
- [ ] `src/shared/errors/app.error.ts`
- [ ] `src/shared/constants/fees.ts`
- [ ] Módulo `products` — GET /products, GET /products/:id
- [ ] Seeder con 3 productos dummy (imágenes de picsum.photos)
- [ ] Módulo `customers` — POST /customers upsert by email
- [ ] Módulo `transactions` — POST, GET, POST /:id/pay
- [ ] Módulo `deliveries` — POST interno, GET /:transactionId
- [ ] `WompiService` con tokenización + firma + pago
- [ ] Decrement stock solo si APPROVED
- [ ] Swagger en /api/docs
- [ ] Global HttpExceptionFilter
- [ ] TransformInterceptor `{ data, meta }`
- [ ] Helmet + CORS + ThrottlerGuard
- [ ] Tests Jest >80% coverage
- [ ] `.env.example`

---

## 📋 Reglas estrictas

1. Lógica de negocio solo en use cases, nunca en controllers
2. Todos los use cases retornan `Result<T>` — sin throw desde capa de aplicación
3. `WOMPI_PRIVATE_KEY` e `WOMPI_INTEGRITY_KEY` nunca en respuestas HTTP
4. Usar `sequelize-typescript` con decoradores `@Table @Column @Model`
5. Los ports son interfaces en `/domain`, los adapters son implementaciones en `/infrastructure`
6. Todos los DTOs documentados con `@ApiProperty()`
7. El seeder corre automáticamente si products está vacío al iniciar