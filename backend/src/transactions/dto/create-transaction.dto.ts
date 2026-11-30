import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { TransactionType } from '../../generated/prisma/enums';

export class CreateTransactionDto {
  @ApiProperty({ format: 'uuid', description: 'ID ví nguồn' })
  @IsUUID()
  walletId: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'ID ví đích (bắt buộc khi type = TRANSFER)',
  })
  @ValidateIf((dto: CreateTransactionDto) => dto.type === TransactionType.TRANSFER)
  @IsUUID()
  destinationWalletId?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'ID danh mục Thu/Chi' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({ enum: TransactionType, example: TransactionType.EXPENSE })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ example: 50000, minimum: 0.01 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount: number;

  @ApiPropertyOptional({ example: 'Ăn trưa' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  note?: string;

  @ApiPropertyOptional({ example: '2026-11-30T12:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  transactionDate?: string;
}
