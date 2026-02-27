import { AppError } from '../../../shared/errors/app.error';

export const TransactionErrors = {
  notFound: () => new AppError('TRANSACTION_NOT_FOUND', 'Transacción no encontrada'),
  paymentFailed: (msg: string) => new AppError('PAYMENT_FAILED', msg),
  alreadyProcessed: () => new AppError('ALREADY_PROCESSED', 'La transacción ya fue procesada'),
};
