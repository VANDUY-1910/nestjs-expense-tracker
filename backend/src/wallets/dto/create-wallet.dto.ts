import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateWalletDto {
  @ApiProperty({ example: 'Ví tiền mặt' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'VND', default: 'VND' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 1000000, default: 0 })
  @IsOptional()
  @IsNumber()
  balance?: number;
}
