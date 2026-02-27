export interface Customer {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  createdAt: Date;
  updatedAt: Date;
}
