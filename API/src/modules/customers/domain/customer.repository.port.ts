import { Customer } from './customer.entity';

export interface UpsertCustomerData {
  email: string;
  fullName: string;
  phone?: string;
}

export interface CustomerRepositoryPort {
  upsertByEmail(data: UpsertCustomerData): Promise<Customer>;
  findById(id: string): Promise<Customer | null>;
}

export const CUSTOMER_REPOSITORY = 'CUSTOMER_REPOSITORY';
