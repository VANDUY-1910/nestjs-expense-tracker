import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { CategoryType, TransactionType } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';

const BUDGET_INCLUDE = {
  category: {
    select: { id: true, name: true, type: true, icon: true, color: true },
  },
} as const;

@Injectable()
export class BudgetsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBudgetDto) {
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);

    this.validateDateRange(startDate, endDate);
    await this.validateExpenseCategory(userId, dto.categoryId);

    const existing = await this.prisma.budget.findUnique({
      where: {
        userId_categoryId_startDate_endDate: {
          userId,
          categoryId: dto.categoryId,
          startDate,
          endDate,
        },
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException(
        'A budget already exists for this category and date range',
      );
    }

    const budget = await this.prisma.budget.create({
      data: {
        userId,
        categoryId: dto.categoryId,
        amount: new Prisma.Decimal(dto.amount),
        period: dto.period,
        startDate,
        endDate,
        alertThreshold: dto.alertThreshold ?? 80,
      },
      include: BUDGET_INCLUDE,
    });

    return this.attachProgress(budget, await this.calculateSpentMap(userId, [budget]));
  }

  async findAll(userId: string) {
    const budgets = await this.prisma.budget.findMany({
      where: { userId },
      include: BUDGET_INCLUDE,
      orderBy: [{ startDate: 'desc' }, { createdAt: 'desc' }],
    });

    if (budgets.length === 0) {
      return [];
    }

    const spentMap = await this.calculateSpentMap(userId, budgets);
    return budgets.map((budget) => this.attachProgress(budget, spentMap));
  }

  async findOne(userId: string, id: string) {
    const budget = await this.findOwnedBudget(userId, id);
    const spentMap = await this.calculateSpentMap(userId, [budget]);
    return this.attachProgress(budget, spentMap);
  }

  async update(userId: string, id: string, dto: UpdateBudgetDto) {
    const existing = await this.findOwnedBudget(userId, id);

    const nextCategoryId = dto.categoryId ?? existing.categoryId;
    const nextStartDate = dto.startDate ? new Date(dto.startDate) : existing.startDate;
    const nextEndDate = dto.endDate ? new Date(dto.endDate) : existing.endDate;

    this.validateDateRange(nextStartDate, nextEndDate);

    if (dto.categoryId) {
      await this.validateExpenseCategory(userId, dto.categoryId);
    }

    if (
      nextCategoryId !== existing.categoryId ||
      nextStartDate.getTime() !== existing.startDate.getTime() ||
      nextEndDate.getTime() !== existing.endDate.getTime()
    ) {
      const duplicate = await this.prisma.budget.findUnique({
        where: {
          userId_categoryId_startDate_endDate: {
            userId,
            categoryId: nextCategoryId,
            startDate: nextStartDate,
            endDate: nextEndDate,
          },
        },
        select: { id: true },
      });

      if (duplicate && duplicate.id !== existing.id) {
        throw new ConflictException(
          'A budget already exists for this category and date range',
        );
      }
    }

    const updated = await this.prisma.budget.update({
      where: { id: existing.id },
      data: {
        categoryId: nextCategoryId,
        startDate: nextStartDate,
        endDate: nextEndDate,
        ...(dto.amount !== undefined
          ? { amount: new Prisma.Decimal(dto.amount) }
          : {}),
        ...(dto.period !== undefined ? { period: dto.period } : {}),
        ...(dto.alertThreshold !== undefined
          ? { alertThreshold: dto.alertThreshold }
          : {}),
      },
      include: BUDGET_INCLUDE,
    });

    const spentMap = await this.calculateSpentMap(userId, [updated]);
    return this.attachProgress(updated, spentMap);
  }

  async remove(userId: string, id: string) {
    const existing = await this.findOwnedBudget(userId, id);

    await this.prisma.budget.delete({
      where: { id: existing.id },
    });

    return { deleted: true, id: existing.id };
  }

  private async findOwnedBudget(userId: string, id: string) {
    const budget = await this.prisma.budget.findUnique({
      where: { id },
      include: BUDGET_INCLUDE,
    });

    if (!budget) {
      throw new NotFoundException(`Budget "${id}" not found`);
    }

    if (budget.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this budget',
      );
    }

    return budget;
  }

  private validateDateRange(startDate: Date, endDate: Date): void {
    if (startDate >= endDate) {
      throw new BadRequestException('startDate must be earlier than endDate');
    }
  }

  private async validateExpenseCategory(
    userId: string,
    categoryId: string,
  ): Promise<void> {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true, userId: true, isDefault: true, type: true },
    });

    if (!category) {
      throw new NotFoundException(`Category "${categoryId}" not found`);
    }

    const isAllowed =
      (category.isDefault && category.userId === null) ||
      category.userId === userId;

    if (!isAllowed) {
      throw new ForbiddenException(
        'You do not have permission to use this category',
      );
    }

    if (category.type !== CategoryType.EXPENSE) {
      throw new BadRequestException(
        'Budgets can only be created for EXPENSE categories',
      );
    }
  }

  private async calculateSpentMap(
    userId: string,
    budgets: Array<{
      id: string;
      categoryId: string;
      startDate: Date;
      endDate: Date;
    }>,
  ): Promise<Map<string, Prisma.Decimal>> {
    const categoryIds = Array.from(new Set(budgets.map((b) => b.categoryId)));
    const minStartDate = new Date(
      Math.min(...budgets.map((b) => b.startDate.getTime())),
    );
    const maxEndDate = new Date(
      Math.max(...budgets.map((b) => b.endDate.getTime())),
    );

    const expenses = await this.prisma.transaction.findMany({
      where: {
        userId,
        type: TransactionType.EXPENSE,
        categoryId: { in: categoryIds },
        transactionDate: {
          gte: minStartDate,
          lte: maxEndDate,
        },
      },
      select: {
        categoryId: true,
        amount: true,
        transactionDate: true,
      },
    });

    const spentMap = new Map<string, Prisma.Decimal>();
    for (const budget of budgets) {
      let total = new Prisma.Decimal(0);
      for (const tx of expenses) {
        if (
          tx.categoryId === budget.categoryId &&
          tx.transactionDate >= budget.startDate &&
          tx.transactionDate <= budget.endDate
        ) {
          total = total.add(tx.amount);
        }
      }
      spentMap.set(budget.id, total);
    }

    return spentMap;
  }

  private attachProgress<
    T extends { id: string; amount: Prisma.Decimal; alertThreshold: number | null },
  >(budget: T, spentMap: Map<string, Prisma.Decimal>) {
    const spentAmount = spentMap.get(budget.id) ?? new Prisma.Decimal(0);
    const remainingAmount = budget.amount.sub(spentAmount);
    const amountNum = Number(budget.amount);
    const spentNum = Number(spentAmount);
    const usagePercentage =
      amountNum > 0 ? Math.round((spentNum / amountNum) * 10000) / 100 : 0;

    return {
      ...budget,
      spentAmount,
      remainingAmount,
      usagePercentage,
      isExceeded: spentAmount.gt(budget.amount),
      isAlertTriggered:
        budget.alertThreshold !== null &&
        usagePercentage >= budget.alertThreshold,
    };
  }
}
