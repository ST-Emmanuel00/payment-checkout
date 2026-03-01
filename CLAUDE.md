# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Monorepo Structure

Two independent services, each with its own `package.json`, `node_modules`, and `CLAUDE.md`:

```
payment-checkout/
├── API/    # NestJS REST API → deployed as AWS Lambda
└── UI/     # React SPA → deployed to AWS S3 + CloudFront
```

All commands must be run from the respective service directory (`cd API` or `cd UI`).

## Commands

### API (NestJS)

```bash
cd API
npm run start:dev        # Hot-reload dev server (port 3000)
npm run offline          # Run as Lambda locally via serverless-offline
npm run test             # Unit tests (Jest, excludes *.integration.spec.ts)
npm run test:integration # Integration tests (requires PostgreSQL)
npm run test:e2e         # E2E tests
npm run test:cov         # Coverage report
npm run lint             # ESLint with auto-fix
npm run build            # Compile TypeScript to dist/
npm run deploy:dev       # test → build → serverless deploy (dev stage)
```

### UI (React + Vite)

```bash
cd UI
npm run dev              # Vite dev server (port 5173)
npm run test             # Vitest (jsdom environment)
npm run coverage         # Vitest coverage
npm run build            # TypeScript check + Vite production build
npm run deploy:dev       # Serverless S3 sync (dev stage)
```

## Architecture Overview

### Backend — Hexagonal Architecture + Railway-Oriented Programming

Modules follow a strict three-layer structure: `domain/` → `application/` → `infrastructure/`.

- **Domain**: entities, repository port interfaces, domain errors (no framework dependencies)
- **Application**: use cases and services; all use cases return `Result<T>` instead of throwing
- **Infrastructure**: NestJS controllers, Sequelize models/repositories, external services (WompiService)

The `Result<T>` type in `src/shared/result/result.type.ts` is central — use `ok(data)` / `fail(error)` everywhere in application layer. Controllers unwrap results via `BaseController`.

Global pipeline: `ValidationPipe` → `ThrottlerGuard` → use case → `TransformInterceptor` (wraps responses in `{ data, meta }`) → `HttpExceptionFilter` (converts `AppError` to HTTP errors).

### Frontend — Flux Architecture (Redux Toolkit)

Checkout state flows through Redux. The `step` field (1–5) is the single source of truth for navigation — `CheckoutPage.tsx` renders the appropriate step component based on it.

Thunks in `src/store/thunks/checkout.thunks.ts` handle all API calls; components only dispatch actions. Card data is never stored in Redux or localStorage — only `lastFour` and `brand` are kept as `cardMeta`.

A localStorage middleware persists `step`, `productId`, `customerId`, `transactionId`, and `transactionResult` across page refreshes (but not card data or delivery form data).

### Payment Flow

The frontend orchestrates the full payment sequence in a single thunk:

1. `POST /customers` — upsert customer by email
2. `POST /transactions` — create `PENDING` transaction
3. `POST /transactions/:id/pay` — backend tokenizes card with Wompi, fetches `acceptance_token`, computes SHA256 integrity signature, submits to Wompi, updates DB status
4. If `APPROVED`: backend creates delivery record and decrements stock
5. UI polls/reads result → Step 4 (result screen) → Step 5 (cleanup + redirect)

### Business Constants

Fixed fees applied to every transaction (`API/src/shared/constants/fees.ts`):
- `BASE_FEE_CENTS = 300000` ($3,000 COP)
- `DELIVERY_FEE_CENTS = 800000` ($8,000 COP)

## Environment Setup

### API (`API/.env`)
```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=payment_checkout
WOMPI_PUBLIC_KEY=pub_stagtest_...
WOMPI_PRIVATE_KEY=prv_stagtest_...
WOMPI_INTEGRITY_KEY=stagtest_integrity_...
WOMPI_API_URL=https://api-sandbox.co.uat.wompi.dev/v1
CORS_ORIGIN=http://localhost:5173
```

### UI (`UI/.env`)
```env
VITE_API_URL=http://localhost:3000
```

The product seeder runs automatically on startup if the `products` table is empty.

## Test Cards (Wompi Sandbox)

| Card | Number | CVV | Result |
|------|--------|-----|--------|
| VISA | `4111111111111111` | `123` | APPROVED |
| Mastercard | `5500000000000004` | `123` | APPROVED |
| VISA | `4111111111111129` | `123` | DECLINED |

Use any future expiry date (e.g., `12/29`).

## AWS Dev URLs

| Service | URL |
|---------|-----|
| API | https://1xiikw9lsi.execute-api.us-east-1.amazonaws.com/api/dev |
| Swagger | https://1xiikw9lsi.execute-api.us-east-1.amazonaws.com/docs |
| UI | https://ui-bay.vercel.app/ |

## Key Rules

- Business logic lives exclusively in use cases, never in controllers
- `WOMPI_PRIVATE_KEY` and `WOMPI_INTEGRITY_KEY` must never appear in HTTP responses
- Never store full card numbers in Redux, localStorage, or the database
- API unit tests exclude `.integration.spec.ts` files; run those separately with `test:integration`
- Each service has its own detailed `CLAUDE.md` with patterns, schema, and strict rules — read them before modifying that service
