import { Controller, Get, HttpException, HttpStatus, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DeliveriesService } from '../../application/deliveries.service';

@ApiTags('deliveries')
@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Get(':transactionId')
  @ApiOperation({ summary: 'Obtener la entrega asociada a una transacción' })
  @ApiResponse({ status: 200, description: 'Entrega encontrada' })
  @ApiResponse({ status: 404, description: 'Entrega no encontrada' })
  async findByTransaction(@Param('transactionId', ParseUUIDPipe) transactionId: string) {
    const result = await this.deliveriesService.findByTransactionId(transactionId);
    if (!result.success) {
      throw new HttpException(result.error.message, HttpStatus.NOT_FOUND);
    }
    return result.data;
  }
}
