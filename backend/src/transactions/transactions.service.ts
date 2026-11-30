import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { TransactionType } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { QueryTransactionsDto } from './dto/query-transactions.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

const TRANSACTION_INCLUDE = {
  wallet: {
    select: { id: true, name: true, currency: true, type: true },
  },
  destinationWallet: {
    select: { id: true, name: true, currency: true, type: true },
  },
  category: {
    select: { id: true, name: true, type: true, icon: true, color: true },
  },
} as const;

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateTransactionDto) {
    const amount = new Prisma.Decimal(dto.amount);

    return this.prisma.$transaction(async (tx) => {
      await this.validateTransactionReferences(tx, userId, {
        walletId: dto.walletId,
        destinationWalletId:
          dto.type === TransactionType.TRANSFER
            ? (dto.destinationWalletId ?? null)
            : null,
        categoryId: dto.categoryId ?? null,
        type: dto.type,
      });

      const created = await tx.transaction.create({
        data: {
          userId,
          walletId: dto.walletId,
          destinationWalletId:
            dto.type === TransactionType.TRANSFER
              ? (dto.destinationWalletId ?? null)
              : null,
          categoryId:
            dto.type === TransactionType.TRANSFER
              ? null
              : (dto.categoryId ?? null),
          type: dto.type,
          amount,
          note: dto.note,
          transactionDate: dto.transactionDate
            ? new Date(dto.transactionDate)
            : new Date(),
        },
        include: TRANSACTION_INCLUDE,
      });

      await this.applyWalletBalanceEffect(
        tx,
        {
          type: created.type,
          walletId: created.walletId,
          destinationWalletId: created.destinationWalletId,
          amount: created.amount,
        },
        'apply',
      );

      return created;
    });
  }

  async findAll(userId: string, query: QueryTransactionsDto) {
    const { page, limit, walletId, categoryId, type, startDate, endDate, search } =
      query;

    const where: Prisma.TransactionWhereInput = {
      userId,
      ...(walletId
        ? {
            OR: [{ walletId }, { destinationWalletId: walletId }],
          }
        : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(type ? { type } : {}),
      ...(startDate || endDate
        ? {
            transactionDate: {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate ? { lte: new Date(endDate) } : {}),
            },
          }
        : {}),
      ...(search
        ? {
            note: {
              contains: search,
              mode: 'insensitive',
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        include: TRANSACTION_INCLUDE,
        orderBy: [{ transactionDate: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(userId: string, id: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: TRANSACTION_INCLUDE,
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction "${id}" not found`);
    }

    if (transaction.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this transaction',
      );
    }

    return transaction;
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await this.findOwnedTransactionInTx(tx, userId, id);

      // Hoàn tác biến động số dư của giao dịch cũ trước khi áp dụng giá trị mới
      await this.applyWalletBalanceEffect(
        tx,
        {
          type: existing.type,
          walletId: existing.walletId,
          destinationWalletId: existing.destinationWalletId,
          amount: existing.amount,
        },
        'revert',
      );

      const nextType = dto.type ?? existing.type;
      const nextWalletId = dto.walletId ?? existing.walletId;
      const nextDestinationWalletId =
        nextType === TransactionType.TRANSFER
          ? dto.destinationWalletId !== undefined
            ? dto.destinationWalletId
            : existing.destinationWalletId
          : null;
      const nextCategoryId =
        nextType === TransactionType.TRANSFER
          ? null
          : dto.categoryId !== undefined
            ? dto.categoryId
            : existing.categoryId;
      const nextAmount =
        dto.amount !== undefined
          ? new Prisma.Decimal(dto.amount)
          : existing.amount;

      await this.validateTransactionReferences(tx, userId, {
        walletId: nextWalletId,
        destinationWalletId: nextDestinationWalletId,
        categoryId: nextCategoryId,
        type: nextType,
      });

      const updated = await tx.transaction.update({
        where: { id: existing.id },
        data: {
          walletId: nextWalletId,
          destinationWalletId: nextDestinationWalletId,
          categoryId: nextCategoryId,
          type: nextType,
          amount: nextAmount,
          ...(dto.note !== undefined ? { note: dto.note } : {}),
          ...(dto.transactionDate !== undefined
            ? { transactionDate: new Date(dto.transactionDate) }
            : {}),
        },
        include: TRANSACTION_INCLUDE,
      });

      await this.applyWalletBalanceEffect(
        tx,
        {
          type: updated.type,
          walletId: updated.walletId,
          destinationWalletId: updated.destinationWalletId,
          amount: updated.amount,
        },
        'apply',
      );

      return updated;
    });
  }

  async remove(userId: string, id: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await this.findOwnedTransactionInTx(tx, userId, id);

      await this.applyWalletBalanceEffect(
        tx,
        {
          type: existing.type,
          walletId: existing.walletId,
          destinationWalletId: existing.destinationWalletId,
          amount: existing.amount,
        },
        'revert',
      );

      await tx.transaction.delete({
        where: { id: existing.id },
      });

      return { deleted: true, id: existing.id };
    });
  }

  private async findOwnedTransactionInTx(
    tx: Prisma.TransactionClient,
    userId: string,
    id: string,
  ) {
    const transaction = await tx.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction "${id}" not found`);
    }

    if (transaction.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this transaction',
      );
    }

    return transaction;
  }

  private async validateTransactionReferences(
    tx: Prisma.TransactionClient,
    userId: string,
    params: {
      walletId: string;
      destinationWalletId: string | null;
      categoryId: string | null;
      type: TransactionType;
    },
  ): Promise<void> {
    const sourceWallet = await tx.wallet.findUnique({
      where: { id: params.walletId },
      select: { id: true, userId: true, isArchived: true, currency: true },
    });

    if (!sourceWallet) {
      throw new NotFoundException(`Wallet "${params.walletId}" not found`);
    }
    if (sourceWallet.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to use this wallet',
      );
    }

    if (params.type === TransactionType.TRANSFER) {
      if (!params.destinationWalletId) {
        throw new BadRequestException(
          'destinationWalletId is required for TRANSFER transactions',
        );
      }
      if (params.destinationWalletId === params.walletId) {
        throw new BadRequestException(
          'Source wallet and destination wallet must be different',
        );
      }

      const destinationWallet = await tx.wallet.findUnique({
        where: { id: params.destinationWalletId },
        select: { id: true, userId: true, currency: true },
      });

      if (!destinationWallet) {
        throw new NotFoundException(
          `Destination wallet "${params.destinationWalletId}" not found`,
        );
      }
      if (destinationWallet.userId !== userId) {
        throw new ForbiddenException(
          'You do not have permission to use the destination wallet',
        );
      }
      if (destinationWallet.currency !== sourceWallet.currency) {
        throw new BadRequestException(
          'Source and destination wallets must use the same currency',
        );
      }
    }

    if (params.categoryId && params.type !== TransactionType.TRANSFER) {
      const category = await tx.category.findUnique({
        where: { id: params.categoryId },
        select: { id: true, userId: true, isDefault: true, type: true },
      });

      if (!category) {
        throw new NotFoundException(`Category "${params.categoryId}" not found`);
      }

      const isAllowedCategory =
        (category.isDefault && category.userId === null) ||
        category.userId === userId;

      if (!isAllowedCategory) {
        throw new ForbiddenException(
          'You do not have permission to use this category',
        );
      }

      if ((category.type as string) !== (params.type as string)) {
        throw new BadRequestException(
          `Category type "${category.type}" does not match transaction type "${params.type}"`,
        );
      }
    }
  }

  private async applyWalletBalanceEffect(
    tx: Prisma.TransactionClient,
    transaction: {
      type: TransactionType;
      walletId: string;
      destinationWalletId: string | null;
      amount: Prisma.Decimal;
    },
    mode: 'apply' | 'revert',
  ): Promise<void> {
    const isApply = mode === 'apply';

    if (transaction.type === TransactionType.INCOME) {
      await tx.wallet.update({
        where: { id: transaction.walletId },
        data: {
          balance: isApply
            ? { increment: transaction.amount }
            : { decrement: transaction.amount },
        },
      });
      return;
    }

    if (transaction.type === TransactionType.EXPENSE) {
      await tx.wallet.update({
        where: { id: transaction.walletId },
        data: {
          balance: isApply
            ? { decrement: transaction.amount }
            : { increment: transaction.amount },
        },
      });
      return;
    }

    if (transaction.type === TransactionType.TRANSFER) {
      await tx.wallet.update({
        where: { id: transaction.walletId },
        data: {
          balance: isApply
            ? { decrement: transaction.amount }
            : { increment: transaction.amount },
        },
      });

      if (transaction.destinationWalletId) {
        await tx.wallet.update({
          where: { id: transaction.destinationWalletId },
          data: {
            balance: isApply
              ? { increment: transaction.amount }
              : { decrement: transaction.amount },
          },
        });
      }
    }
  }
}
