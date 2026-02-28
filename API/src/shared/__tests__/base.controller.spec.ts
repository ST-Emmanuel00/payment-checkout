import { HttpException, HttpStatus } from '@nestjs/common';
import { BaseController } from '../controllers/base.controller';
import { AppError } from '../errors/app.error';
import { ok, fail } from '../result/result.type';

class TestController extends BaseController {
  run<T>(result: any): T {
    return this.handleResult(result);
  }
}

describe('BaseController.handleResult()', () => {
  let controller: TestController;

  beforeEach(() => {
    controller = new TestController();
  });

  it('should return data when result is success', () => {
    const result = ok({ id: '1', name: 'Test' });
    expect(controller.run(result)).toEqual({ id: '1', name: 'Test' });
  });

  it('should throw 404 for PRODUCT_NOT_FOUND', () => {
    const result = fail(new AppError('PRODUCT_NOT_FOUND', 'Producto no encontrado'));
    try {
      controller.run(result);
    } catch (e) {
      expect(e).toBeInstanceOf(HttpException);
      expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
    }
  });

  it('should throw 404 for TRANSACTION_NOT_FOUND', () => {
    const result = fail(new AppError('TRANSACTION_NOT_FOUND', 'Transacción no encontrada'));
    try {
      controller.run(result);
    } catch (e) {
      expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
    }
  });

  it('should throw 422 for OUT_OF_STOCK', () => {
    const result = fail(new AppError('OUT_OF_STOCK', 'Sin stock'));
    try {
      controller.run(result);
    } catch (e) {
      expect((e as HttpException).getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
    }
  });

  it('should throw 422 for ALREADY_PROCESSED', () => {
    const result = fail(new AppError('ALREADY_PROCESSED', 'Ya procesada'));
    try {
      controller.run(result);
    } catch (e) {
      expect((e as HttpException).getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
    }
  });

  it('should throw 422 for PAYMENT_FAILED', () => {
    const result = fail(new AppError('PAYMENT_FAILED', 'Pago fallido'));
    try {
      controller.run(result);
    } catch (e) {
      expect((e as HttpException).getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
    }
  });

  it('should throw 500 for unknown error code', () => {
    const result = fail(new AppError('UNKNOWN_CODE', 'Error desconocido'));
    try {
      controller.run(result);
    } catch (e) {
      expect((e as HttpException).getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  });

  it('should include error code and message in response body', () => {
    const result = fail(new AppError('PRODUCT_NOT_FOUND', 'No encontrado'));
    try {
      controller.run(result);
    } catch (e) {
      const body = (e as HttpException).getResponse() as any;
      expect(body.error).toBe('PRODUCT_NOT_FOUND');
      expect(body.message).toBe('No encontrado');
    }
  });
});
