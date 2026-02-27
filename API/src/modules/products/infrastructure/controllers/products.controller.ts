import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ProductsService } from '../../application/products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los productos con stock disponible' })
  @ApiResponse({ status: 200, description: 'Lista de productos' })
  async findAll() {
    const result = await this.productsService.findAll();
    if (!result.success) {
      throw new HttpException(result.error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
    return result.data;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de un producto por ID' })
  @ApiResponse({ status: 200, description: 'Producto encontrado' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const result = await this.productsService.findById(id);
    if (!result.success) {
      throw new HttpException(result.error.message, HttpStatus.NOT_FOUND);
    }
    return result.data;
  }
}
