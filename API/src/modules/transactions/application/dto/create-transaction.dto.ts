import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateTransactionDto {
  @ApiProperty({ example: 'uuid-del-cliente', description: 'ID del cliente' })
  @IsUUID()
  customerId: string;

  @ApiProperty({ example: 'uuid-del-producto', description: 'ID del producto' })
  @IsUUID()
  productId: string;
}
