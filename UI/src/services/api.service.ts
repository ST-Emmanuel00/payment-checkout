import axios from 'axios';
import type {
  CreateCustomerDto,
  CreateTransactionDto,
  PaymentDto,
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/dev',
  headers: { 'Content-Type': 'application/json' },
});

export const productService = {
  getAll: () => api.get('/products'),
  getById: (id: string) => api.get(`/products/${id}`),
};

export const checkoutService = {
  createCustomer: (data: CreateCustomerDto) =>
    api.post('/customers', data),
  createTransaction: (data: CreateTransactionDto) =>
    api.post('/transactions', data),
  processPayment: (transactionId: string, data: PaymentDto) =>
    api.post(`/transactions/${transactionId}/pay`, data),
  getTransaction: (id: string) =>
    api.get(`/transactions/${id}`),
  getDelivery: (transactionId: string) =>
    api.get(`/deliveries/${transactionId}`),
};
