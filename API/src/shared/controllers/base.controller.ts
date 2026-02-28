import { HttpException, HttpStatus } from '@nestjs/common';
import { AppError } from '../errors/app.error';
import { Result } from '../result/result.type';

const STATUS_MAP: Record<string, HttpStatus> = {
  PRODUCT_NOT_FOUND: HttpStatus.NOT_FOUND,
  OUT_OF_STOCK: HttpStatus.UNPROCESSABLE_ENTITY,
  TRANSACTION_NOT_FOUND: HttpStatus.NOT_FOUND,
  ALREADY_PROCESSED: HttpStatus.UNPROCESSABLE_ENTITY,
  PAYMENT_FAILED: HttpStatus.UNPROCESSABLE_ENTITY,
  DELIVERY_NOT_FOUND: HttpStatus.NOT_FOUND
}

export abstract class BaseController {
  protected handleResult<T>(
    result: Result<T, AppError>,
  ): T {
    if (!result.success) {
      const status = STATUS_MAP[result.error.code] ?? HttpStatus.INTERNAL_SERVER_ERROR;
      throw new HttpException(
        { message: result.error.message, error: result.error.code },
        status,
      );
    }
    return result.data;
  }
}
