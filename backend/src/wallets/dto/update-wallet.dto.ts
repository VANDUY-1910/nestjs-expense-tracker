import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateWalletDto {
  @ApiPropertyOptional({ example: 'Tài khoản ngân hàng' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'VND' })
  @IsOptional()
  @IsString()
  currency?: string;
}
