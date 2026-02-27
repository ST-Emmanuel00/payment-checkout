import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpsertCustomerDto {
  @ApiProperty({ example: 'juan@ejemplo.com', description: 'Email del cliente' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Juan Pérez', description: 'Nombre completo del cliente' })
  @IsString()
  @MaxLength(255)
  fullName: string;

  @ApiPropertyOptional({ example: '+573001234567', description: 'Teléfono del cliente' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;
}
