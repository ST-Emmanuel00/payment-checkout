import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseController } from '../../../../shared/controllers/base.controller';
import { ProductsService } from '../../application/products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController extends BaseController {
  constructor(private readonly productsService: ProductsService) {
    super();
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los productos con stock disponible' })
  @ApiResponse({ status: 200, description: 'Lista de productos' })
  async findAll() {
    return this.handleResult(await this.productsService.findAll());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de un producto por ID' })
  @ApiResponse({ status: 200, description: 'Producto encontrado' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.handleResult(await this.productsService.findById(id));
  }
}
