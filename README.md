<p align="center">
  <a href="http://nestjs.com/" target="blank">
    <img src="https://i.pinimg.com/originals/34/94/08/34940846644adb647e1aca332d1e8f71.png" width="200" alt="Logo" />
  </a>
</p>

<h1 align="center">Payment Checkout</h1>

<p align="center">
  Full-stack payment checkout with 5-step flow, card tokenization and serverless deployment on AWS Lambda.
</p>

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [AWS Dev URLs](#aws-dev-urls)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [Documentation](#documentation)

---

## Overview

SPA checkout flow with 5 sequential steps:

```
Step 1 → Product page with stock
Step 2 → Credit card + delivery form (Modal)
Step 3 → Order summary with fees (Backdrop)
Step 4 → Transaction result (APPROVED / DECLINED / ERROR)
Step 5 → Redirect to product page with updated stock
```

Fees applied per transaction:

| Fee | Amount |
|-----|--------|
| Base fee | $3,000 COP |
| Delivery fee | $8,000 COP |

---

## Architecture

```
payment-checkout/
├── UI/     # React SPA (Vite)
└── API/    # NestJS REST API (AWS Lambda)
```

- **UI** follows Flux architecture with Redux Toolkit. Checkout state is persisted in `localStorage`.
- **API** follows Hexagonal Architecture with Railway Oriented Programming (`Result<T>`). Business logic lives exclusively in use cases.

---

## Tech Stack

### UI
| | |
|---|---|
| Language | TypeScript |
| Paradigm | Functional |
| Framework | React 18 |
| State management | Redux Toolkit |
| Styling | Tailwind CSS v3 |
| Build tool | Vite |
| Testing | Vitest + Testing Library |

### API
| | |
|---|---|
| Language | TypeScript |
| Paradigm | OOP / Hexagonal |
| Framework | NestJS |
| ORM | Sequelize |
| Database | PostgreSQL |
| Payment gateway | Wompi (sandbox) |
| Deployment | AWS Lambda + Serverless Framework |
| Testing | Jest |

---

## Project Structure

```
UI/src/
├── store/
│   ├── slices/         # productSlice, checkoutSlice, uiSlice
│   └── thunks/         # product.thunks, checkout.thunks
├── pages/              # CheckoutPage
├── components/
│   ├── steps/          # Step1–Step5
│   └── ui/             # Modal, Backdrop, inputs, badges
├── services/           # api.service (axios)
├── hooks/              # useCheckout, useCardDetection
├── utils/              # luhn, formatCurrency, localStorage
└── types/              # index.ts

API/src/
├── modules/
│   ├── products/       # domain / application / infrastructure
│   ├── customers/
│   ├── transactions/   # includes WompiService
│   └── deliveries/
├── shared/
│   ├── result/         # Result<T>, ok(), fail()
│   ├── errors/         # AppError
│   ├── constants/      # fees.ts
│   ├── filters/        # HttpExceptionFilter
│   └── interceptors/   # TransformInterceptor
└── database/
    └── seeders/        # products.seeder
```

---

## AWS Dev URLs

| Service | URL |
|---------|-----|
| API (backend) | https://1xiikw9lsi.execute-api.us-east-1.amazonaws.com/api/dev |
| UI (frontend) | https://payment-checkout-ui-dev-us-east-1.s3-website-us-east-1.amazonaws.com/ |

---

## Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL running locally
- Wompi sandbox credentials

### API

```bash
cd API
cp .env.example .env   # fill in your credentials
npm install
npm run start:dev
```

### UI

```bash
cd UI
cp .env.example .env   # set VITE_API_URL
npm install
npm run dev
```

---

## Scripts

### API

| Script | Description |
|--------|-------------|
| `npm run start:dev` | Start with hot reload |
| `npm run test` | Unit tests |
| `npm run test:e2e` | E2E tests |
| `npm run test:integration` | Integration tests |
| `npm run test:cov` | Coverage report |
| `npm run deploy:dev` | Deploy to AWS (dev stage) |
| `npm run deploy:prod` | Deploy to AWS (prod stage) |
| `npm run offline` | Run Lambda locally with serverless-offline |

### UI

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run test` | Run tests with Vitest |
| `npm run coverage` | Coverage report |

---

## Documentation

- [Postman collection](https://www.postman.com/apptower/workspace/payment-checkout/collection/30636207-a423438b-5cd0-48e3-9490-e80c07ecf47e?action=share&source=copy-link&creator=30636207)
- [OpenAPI (Swagger)](https://1xiikw9lsi.execute-api.us-east-1.amazonaws.com/docs)
