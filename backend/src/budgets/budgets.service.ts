import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';

@Injectable()
export class BudgetsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(_userId: string, _dto: CreateBudgetDto) {
    return { message: 'Create budget skeleton' };
  }

  async findAll(_userId: string) {
    return [];
  }

  async findOne(_userId: string, id: string) {
    return { id };
  }

  async update(_userId: string, id: string, _dto: UpdateBudgetDto) {
    return { id };
  }

  async remove(_userId: string, id: string) {
    return { id };
  }
}
