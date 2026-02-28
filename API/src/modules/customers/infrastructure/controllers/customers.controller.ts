import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CustomersService } from '../../application/customers.service';
import { UpsertCustomerDto } from '../../application/dto/upsert-customer.dto';
import { BaseController } from '../../../../shared/controllers/base.controller';

@ApiTags('customers')
@Controller('customers')
export class CustomersController extends BaseController {

  constructor(private readonly customersService: CustomersService) {
    super();
  }

  @Post()
  @ApiOperation({ summary: 'Crear o actualizar cliente por email (upsert)' })
  @ApiResponse({ status: 201, description: 'Cliente creado o actualizado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  async upsert(@Body() dto: UpsertCustomerDto) {
    return this.handleResult(await this.customersService.upsert(dto));
  }
}
