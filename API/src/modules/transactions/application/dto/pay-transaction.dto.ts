import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNumberString, IsString, Length, MaxLength } from 'class-validator';

export class PayTransactionDto {
  @ApiProperty({ example: '4242424242424242', description: 'Número de tarjeta' })
  @IsString()
  @Length(13, 19)
  number: string;

  @ApiProperty({ example: '123', description: 'CVC de la tarjeta' })
  @IsString()
  @Length(3, 4)
  cvc: string;

  @ApiProperty({ example: '12', description: 'Mes de expiración (MM)' })
  @IsNumberString()
  @Length(2, 2)
  expMonth: string;

  @ApiProperty({ example: '29', description: 'Año de expiración (YY)' })
  @IsNumberString()
  @Length(2, 2)
  expYear: string;

  @ApiProperty({ example: 'Juan Pérez', description: 'Nombre en la tarjeta' })
  @IsString()
  @MaxLength(255)
  cardHolder: string;

  @ApiProperty({ example: 'juan@ejemplo.com', description: 'Email del pagador' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Calle 123 #45-67', description: 'Dirección de entrega' })
  @IsString()
  @MaxLength(500)
  address: string;

  @ApiProperty({ example: 'Bogotá', description: 'Ciudad de entrega' })
  @IsString()
  @MaxLength(255)
  city: string;
}
