import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { TransactionsService } from '../../application/transactions.service';
import { CreateTransactionDto } from '../../application/dto/create-transaction.dto';
import { PayTransactionDto } from '../../application/dto/pay-transaction.dto';

@ApiTags('transactions')
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una transacción en estado PENDING' })
  @ApiResponse({ status: 201, description: 'Transacción creada' })
  @ApiResponse({ status: 400, description: 'Producto no encontrado o sin stock' })
  async create(@Body() dto: CreateTransactionDto) {
    const result = await this.transactionsService.create(dto);
    if (!result.success) {
      const status =
        result.error.code === 'PRODUCT_NOT_FOUND' ? HttpStatus.NOT_FOUND : HttpStatus.BAD_REQUEST;
      throw new HttpException({ message: result.error.message, error: result.error.code }, status);
    }
    return result.data;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una transacción por ID' })
  @ApiResponse({ status: 200, description: 'Transacción encontrada' })
  @ApiResponse({ status: 404, description: 'Transacción no encontrada' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const result = await this.transactionsService.findById(id);
    if (!result.success) {
      throw new HttpException(result.error.message, HttpStatus.NOT_FOUND);
    }
    return result.data;
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Procesar el pago de una transacción' })
  @ApiResponse({ status: 200, description: 'Pago procesado' })
  @ApiResponse({ status: 400, description: 'Error en el pago' })
  @ApiResponse({ status: 404, description: 'Transacción no encontrada' })
  async pay(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PayTransactionDto) {
    const result = await this.transactionsService.pay(id, dto);
    if (!result.success) {
      const status =
        result.error.code === 'TRANSACTION_NOT_FOUND' ? HttpStatus.NOT_FOUND : HttpStatus.BAD_REQUEST;
      throw new HttpException({ message: result.error.message, error: result.error.code }, status);
    }
    return result.data;
  }
}
