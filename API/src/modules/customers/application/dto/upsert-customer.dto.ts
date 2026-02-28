import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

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
  @Matches(/^\+?[0-9]{7,15}$/, {
    message: 'phone debe contener solo números, con + opcional al inicio',
  })
  phone?: string;
}
