import { AppError } from '../../../shared/errors/app.error';

export const ProductErrors = {
  notFound: () => new AppError('PRODUCT_NOT_FOUND', 'Producto no encontrado'),
  outOfStock: () => new AppError('OUT_OF_STOCK', 'Sin stock disponible'),
};
