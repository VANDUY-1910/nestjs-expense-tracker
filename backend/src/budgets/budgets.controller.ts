import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common';
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';

@ApiTags('Budgets')
@ApiBearerAuth()
@Controller('budgets')
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo ngân sách mới' })
  create(@CurrentUser('sub') userId: string, @Body() dto: CreateBudgetDto) {
    return this.budgetsService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách ngân sách' })
  findAll(@CurrentUser('sub') userId: string) {
    return this.budgetsService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết ngân sách' })
  findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.budgetsService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật ngân sách' })
  update(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateBudgetDto,
  ) {
    return this.budgetsService.update(userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa ngân sách' })
  remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.budgetsService.remove(userId, id);
  }
}
