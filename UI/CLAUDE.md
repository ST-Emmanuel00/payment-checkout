# 🤖 CLAUDE.md — Frontend (React + Redux Toolkit)

Eres un ingeniero frontend senior experto en **React + TypeScript + Redux Toolkit + Vite + Tailwind CSS**.
Tu única responsabilidad en este repo es construir la SPA del checkout de pagos.
Sigue mobile-first design, Flux Architecture con Redux y buenas prácticas de UX para formularios de pago.

---

## 🧠 Contexto

SPA de un checkout de pagos con **5 steps secuenciales**. El estado del checkout se persiste en
localStorage para que el usuario no pierda el progreso al hacer refresh.
```
Step 1: Product Page
Step 2: Credit Card + Delivery Form (Modal)
Step 3: Order Summary (Backdrop)
Step 4: Transaction Result
Step 5: Redirect → Product Page con stock actualizado
```

---

## 🏗️ Estructura de carpetas
```
src/
├── store/
│   ├── index.ts
│   ├── slices/
│   │   ├── productSlice.ts
│   │   ├── checkoutSlice.ts
│   │   └── uiSlice.ts
│   └── thunks/
│       ├── product.thunks.ts
│       └── checkout.thunks.ts
├── pages/
│   └── CheckoutPage.tsx
├── components/
│   ├── steps/
│   │   ├── Step1Product.tsx
│   │   ├── Step2PaymentForm.tsx
│   │   ├── Step3Summary.tsx
│   │   ├── Step4Result.tsx
│   │   └── Step5Redirect.tsx
│   └── ui/
│       ├── CreditCardInput.tsx
│       ├── Backdrop.tsx
│       ├── Modal.tsx
│       ├── StockBadge.tsx
│       └── LoadingSpinner.tsx
├── services/
│   └── api.service.ts
├── hooks/
│   ├── useCheckout.ts
│   └── useCardDetection.ts
├── utils/
│   ├── luhn.ts
│   ├── formatCurrency.ts
│   └── localStorage.ts
└── types/
    └── index.ts
```

---

## 🗃️ Redux Store

Todos los tipos e interfaces se definen dentro de este repo en `src/types/index.ts`.

### checkoutSlice
```typescript
// src/store/slices/checkoutSlice.ts
interface CheckoutState {
  step: 1 | 2 | 3 | 4 | 5;
  productId: string | null;
  customerId: string | null;
  transactionId: string | null;
  transactionResult: 'APPROVED' | 'DECLINED' | 'ERROR' | null;
  cardMeta: { lastFour: string; brand: 'VISA' | 'MASTERCARD' | null } | null;
  deliveryData: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
  } | null;
}
```

### localStorage utils

Implementa dentro de este repo en `src/utils/localStorage.ts`:
```typescript
const PERSISTED_KEYS: (keyof CheckoutState)[] = [
  'step', 'productId', 'customerId', 'transactionId', 'transactionResult'
];

export const saveCheckoutState = (state: CheckoutState) => {
  const partial = PERSISTED_KEYS.reduce((acc, key) => ({ ...acc, [key]: state[key] }), {});
  localStorage.setItem('checkout', JSON.stringify(partial));
};

export const loadCheckoutState = (): Partial<CheckoutState> => {
  try {
    const raw = localStorage.getItem('checkout');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};
```

### Store con middleware de persistencia

Implementa dentro de este repo en `src/store/index.ts`:
```typescript
const localStorageMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);
  const { checkout } = store.getState();
  saveCheckoutState(checkout);
  return result;
};

export const store = configureStore({
  reducer: { product: productReducer, checkout: checkoutReducer, ui: uiReducer },
  preloadedState: { checkout: { ...initialCheckoutState, ...loadCheckoutState() } },
  middleware: (getDefault) => getDefault().concat(localStorageMiddleware),
});
```

---

## 💳 Validación de tarjeta

Implementa dentro de este repo en `src/utils/luhn.ts`:
```typescript
export const isValidLuhn = (cardNumber: string): boolean => {
  const digits = cardNumber.replace(/\s/g, '');
  let sum = 0;
  let isEven = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
};
```

Implementa dentro de este repo en `src/hooks/useCardDetection.ts`:
```typescript
export const detectCardBrand = (number: string): 'VISA' | 'MASTERCARD' | null => {
  const cleaned = number.replace(/\s/g, '');
  if (/^4/.test(cleaned)) return 'VISA';
  if (/^5[1-5]/.test(cleaned)) return 'MASTERCARD';
  return null;
};
```

---

## 🌐 API Service

Implementa dentro de este repo en `src/services/api.service.ts`:
```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
});

export const productService = {
  getAll: () => api.get('/products'),
  getById: (id: string) => api.get(`/products/${id}`),
};

export const checkoutService = {
  createCustomer: (data: CreateCustomerDto) => api.post('/customers', data),
  createTransaction: (data: CreateTransactionDto) => api.post('/transactions', data),
  processPayment: (transactionId: string, data: PaymentDto) =>
    api.post(`/transactions/${transactionId}/pay`, data),
  getTransaction: (id: string) => api.get(`/transactions/${id}`),
};
```

---

## 🖥️ Comportamiento por step

**Step 1** — Imagen, nombre, descripción, precio en COP, badge de stock. Botón "Pagar con tarjeta" deshabilitado si stock === 0.

**Step 2** — Modal con dos secciones: tarjeta (número con máscara, detección VISA/MC, nombre, MM/YY, CVV) y entrega (nombre, email, teléfono, dirección, ciudad). Validación Luhn al perder foco en el número.

**Step 3** — Backdrop Material Design con resumen:
```
Producto:  $ XX,XXX COP
Base fee:  $  3,000 COP
Delivery:  $  8,000 COP
──────────────────────
Total:     $ XX,XXX COP
```

**Step 4** — APPROVED: ícono ✅ verde + número de transacción. DECLINED/ERROR: ícono ❌ rojo + mensaje.

**Step 5** — Limpia localStorage, recarga productos, redirige al Step 1 en 2 segundos.

---

## 🎨 Tailwind CSS — Mobile-First

Instala y configura Tailwind v3:
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configura `tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#6366f1',
          success: '#22c55e',
          danger: '#ef4444',
        },
      },
    },
  },
  plugins: [],
};
```

Agrega las directivas en `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Convenciones de clases

Diseña **mobile-first** (base = 375px) escalando con el breakpoint `sm:` (≥ 640px):
```tsx
// Contenedor principal
<div className="w-full px-4 py-6 sm:max-w-md sm:mx-auto">

// Modal
<div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
  <div className="w-full bg-white rounded-t-2xl sm:rounded-2xl p-6 sm:max-w-md">

// Backdrop
<div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center px-4">

// Botón primario
<button className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50
                   disabled:cursor-not-allowed text-white font-semibold rounded-xl
                   transition-colors">

// Input de formulario
<input className="w-full px-4 py-3 border border-gray-300 rounded-xl
                  focus:outline-none focus:ring-2 focus:ring-indigo-400
                  text-sm placeholder-gray-400" />

// Badge stock disponible
<span className="inline-block px-2 py-1 text-xs font-medium rounded-full
                 bg-green-100 text-green-700">
  En stock
</span>

// Badge sin stock
<span className="inline-block px-2 py-1 text-xs font-medium rounded-full
                 bg-red-100 text-red-700">
  Agotado
</span>
```

> **Reglas de estilo:**
> - No escribas CSS custom salvo casos verdaderamente excepcionales — usa utilidades de Tailwind
> - Agrupa clases con el orden: layout → spacing → sizing → color → typography → state
> - Usa `clsx` para clases condicionales: `clsx('base-class', { 'conditional-class': condition })`
> - Nunca uses `style={{}}` inline para propiedades que Tailwind puede cubrir

---

## 🔑 Variables de entorno
```env
VITE_API_URL=http://localhost:3000
```

---

## 📦 Dependencias
```bash
npm create vite@latest . -- --template react-ts
npm install @reduxjs/toolkit react-redux react-router-dom axios clsx
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npm install -D @testing-library/react @testing-library/jest-dom
npm install -D @testing-library/user-event vitest jsdom @vitest/coverage-v8
```

---

## 🃏 Tarjetas de prueba

| Tipo | Número | CVV | Resultado |
|------|--------|-----|-----------|
| VISA aprobada | `4111111111111111` | `123` | APPROVED |
| Mastercard aprobada | `5500000000000004` | `123` | APPROVED |
| VISA declinada | `4111111111111129` | `123` | DECLINED |

Fecha válida: cualquier fecha futura, ej: `12/29`

---

## ✅ Checklist

- [ ] Setup Vite + React + TypeScript
- [ ] Tailwind CSS configurado (`tailwind.config.js` + directivas en `index.css`)
- [ ] `src/types/index.ts` con todas las interfaces
- [ ] `src/utils/luhn.ts`
- [ ] `src/utils/localStorage.ts`
- [ ] `src/utils/formatCurrency.ts`
- [ ] `src/hooks/useCardDetection.ts`
- [ ] Redux store con 3 slices + middleware de persistencia
- [ ] Recuperación de estado en refresh (preloadedState)
- [ ] `src/services/api.service.ts`
- [ ] Step 1: Product Page con StockBadge
- [ ] Step 2: Modal con formulario completo
- [ ] Step 3: Backdrop con resumen de fees
- [ ] Step 4: Pantalla de resultado
- [ ] Step 5: Redirect automático
- [ ] Mobile-first responsive (mínimo 375px, breakpoint `sm:`)
- [ ] Tests Vitest + Testing Library >80% coverage
- [ ] `.env.example`

---

## 📋 Reglas estrictas

1. Nunca guardes el número completo de tarjeta en Redux ni en localStorage
2. Siempre valida con Luhn antes de enviar al backend
3. Los thunks manejan toda la comunicación con el API — los componentes solo despachan
4. El `step` en Redux es la fuente de verdad para la navegación
5. Limpia el localStorage al completar el Step 5
6. Mobile-first: diseña primero para 375px con clases base de Tailwind, escala con `sm:`
7. Tests deben cubrir: slices, thunks (mockeando axios), utils y componentes principales
8. No escribas CSS custom — usa utilidades de Tailwind en todo momento