import { AppError } from '../../../shared/errors/app.error';

export const CustomerErrors = {
  notFound: () => new AppError('CUSTOMER_NOT_FOUND', 'Cliente no encontrado'),
};
