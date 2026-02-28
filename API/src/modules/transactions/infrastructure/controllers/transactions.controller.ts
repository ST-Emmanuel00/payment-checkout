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
import { BaseController } from '../../../../shared/controllers/base.controller';

@ApiTags('transactions')
@Controller('transactions')
export class TransactionsController extends BaseController {

  constructor(private readonly transactionsService: TransactionsService) {
    super()
  }

  @Post()
  @ApiOperation({ summary: 'Crear una transacción en estado PENDING' })
  @ApiResponse({ status: 201, description: 'Transacción creada' })
  @ApiResponse({ status: 400, description: 'Producto no encontrado o sin stock' })
  async create(@Body() dto: CreateTransactionDto) {
    return this.handleResult(await this.transactionsService.create(dto));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una transacción por ID' })
  @ApiResponse({ status: 200, description: 'Transacción encontrada' })
  @ApiResponse({ status: 404, description: 'Transacción no encontrada' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.handleResult(await this.transactionsService.findById(id));
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Procesar el pago de una transacción' })
  @ApiResponse({ status: 200, description: 'Pago procesado' })
  @ApiResponse({ status: 400, description: 'Error en el pago' })
  @ApiResponse({ status: 404, description: 'Transacción no encontrada' })
  async pay(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PayTransactionDto) {
    return this.handleResult(await this.transactionsService.pay(id, dto));
  }
}
