import { Controller, Get, HttpException, HttpStatus, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DeliveriesService } from '../../application/deliveries.service';
import { BaseController } from 'src/shared/controllers/base.controller';

@ApiTags('deliveries')
@Controller('deliveries')
export class DeliveriesController extends BaseController {

  constructor(private readonly deliveriesService: DeliveriesService) {
    super()
  }

  @Get(':transactionId')
  @ApiOperation({ summary: 'Obtener la entrega asociada a una transacción' })
  @ApiResponse({ status: 200, description: 'Entrega encontrada' })
  @ApiResponse({ status: 404, description: 'Entrega no encontrada' })
  async findByTransaction(@Param('transactionId', ParseUUIDPipe) transactionId: string) {
    return this.handleResult(await this.deliveriesService.findByTransactionId(transactionId));
  }
}
