import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';

@Injectable()
export class WalletsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateWalletDto) {
    const existing = await this.prisma.wallet.findUnique({
      where: {
        userId_name: {
          userId,
          name: dto.name,
        },
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException(`Wallet "${dto.name}" already exists`);
    }

    const initial = new Prisma.Decimal(dto.initialBalance ?? 0);

    return this.prisma.wallet.create({
      data: {
        userId,
        name: dto.name,
        type: dto.type,
        currency: dto.currency ?? 'VND',
        initialBalance: initial,
        balance: initial,
        icon: dto.icon,
        color: dto.color,
      },
    });
  }

  async findAll(userId: string, includeArchived = false) {
    return this.prisma.wallet.findMany({
      where: {
        userId,
        ...(includeArchived ? {} : { isArchived: false }),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getSummary(userId: string) {
    const wallets = await this.prisma.wallet.findMany({
      where: { userId, isArchived: false },
      select: {
        id: true,
        name: true,
        currency: true,
        balance: true,
      },
    });

    const totalsByCurrency = wallets.reduce<Record<string, Prisma.Decimal>>(
      (acc, wallet) => {
        const current = acc[wallet.currency] ?? new Prisma.Decimal(0);
        acc[wallet.currency] = current.add(wallet.balance);
        return acc;
      },
      {},
    );

    return {
      totalWallets: wallets.length,
      totalsByCurrency: Object.entries(totalsByCurrency).map(
        ([currency, totalBalance]) => ({
          currency,
          totalBalance,
        }),
      ),
    };
  }

  async findOne(userId: string, id: string) {
    return this.findOwnedWallet(userId, id);
  }

  async update(userId: string, id: string, dto: UpdateWalletDto) {
    const wallet = await this.findOwnedWallet(userId, id);

    if (dto.name && dto.name !== wallet.name) {
      const duplicate = await this.prisma.wallet.findUnique({
        where: {
          userId_name: {
            userId,
            name: dto.name,
          },
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(`Wallet "${dto.name}" already exists`);
      }
    }

    return this.prisma.wallet.update({
      where: { id: wallet.id },
      data: dto,
    });
  }

  async remove(userId: string, id: string) {
    const wallet = await this.findOwnedWallet(userId, id);

    await this.prisma.wallet.delete({
      where: { id: wallet.id },
    });

    return { deleted: true, id: wallet.id };
  }

  private async findOwnedWallet(userId: string, id: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { id },
    });

    if (!wallet) {
      throw new NotFoundException(`Wallet "${id}" not found`);
    }

    if (wallet.userId !== userId) {
      throw new ForbiddenException('You do not have permission to access this wallet');
    }

    return wallet;
  }
}
