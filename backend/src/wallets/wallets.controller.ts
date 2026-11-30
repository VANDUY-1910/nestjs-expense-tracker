import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { WalletsService } from './wallets.service';

@ApiTags('Wallets')
@ApiBearerAuth()
@Controller('wallets')
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo ví mới' })
  create(@CurrentUser('sub') userId: string, @Body() dto: CreateWalletDto) {
    return this.walletsService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách ví' })
  findAll(@CurrentUser('sub') userId: string) {
    return this.walletsService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết ví' })
  findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.walletsService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật ví' })
  update(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateWalletDto,
  ) {
    return this.walletsService.update(userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa ví' })
  remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.walletsService.remove(userId, id);
  }
}
