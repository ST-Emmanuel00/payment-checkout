import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CustomersService } from '../../application/customers.service';
import { UpsertCustomerDto } from '../../application/dto/upsert-customer.dto';

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear o actualizar cliente por email (upsert)' })
  @ApiResponse({ status: 201, description: 'Cliente creado o actualizado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  async upsert(@Body() dto: UpsertCustomerDto) {
    const result = await this.customersService.upsert(dto);
    if (!result.success) {
      throw new HttpException(result.error.message, HttpStatus.BAD_REQUEST);
    }
    return result.data;
  }
}
