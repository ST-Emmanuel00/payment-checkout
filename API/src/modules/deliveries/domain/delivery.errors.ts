import { AppError } from '../../../shared/errors/app.error';

export const DeliveryErrors = {
  notFound: () => new AppError('DELIVERY_NOT_FOUND', 'Entrega no encontrada'),
};
