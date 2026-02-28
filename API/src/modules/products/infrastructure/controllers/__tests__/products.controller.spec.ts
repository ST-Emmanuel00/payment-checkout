import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { ProductsController } from '../products.controller';
import { ProductsService } from '../../../application/products.service';
import { ok, fail } from '../../../../../shared/result/result.type';
import { AppError } from '../../../../../shared/errors/app.error';
import type { Product } from '../../../domain/product.entity';

const mockProduct: Product = {
  id: 'uuid-1',
  name: 'Laptop',
  description: 'Gaming laptop',
  price: 150000000,
  imageUrl: 'https://picsum.photos/seed/laptop/600/400',
  stock: 5,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('ProductsController', () => {
  let controller: ProductsController;
  let service: jest.Mocked<ProductsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
          useValue: { findAll: jest.fn(), findById: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get(ProductsController);
    service = module.get(ProductsService);
  });

  describe('findAll()', () => {
    it('should return list of products', async () => {
      service.findAll.mockResolvedValue(ok([mockProduct]));
      const result = await controller.findAll();
      expect(result).toEqual([mockProduct]);
    });

    it('should throw HttpException on failure', async () => {
      service.findAll.mockResolvedValue(fail(new AppError('INTERNAL_ERROR', 'Error interno')));
      await expect(controller.findAll()).rejects.toThrow(HttpException);
    });
  });

  describe('findById()', () => {
    it('should return product when found', async () => {
      service.findById.mockResolvedValue(ok(mockProduct));
      const result = await controller.findById('uuid-1');
      expect(result).toEqual(mockProduct);
    });

    it('should throw 404 when product not found', async () => {
      service.findById.mockResolvedValue(
        fail(new AppError('PRODUCT_NOT_FOUND', 'Producto no encontrado')),
      );
      try {
        await controller.findById('uuid-x');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
      }
    });
  });
});
