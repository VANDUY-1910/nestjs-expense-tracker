import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';

@Injectable()
export class WalletsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(_userId: string, _dto: CreateWalletDto) {
    return { message: 'Create wallet skeleton' };
  }

  async findAll(_userId: string) {
    return [];
  }

  async findOne(_userId: string, id: string) {
    return { id };
  }

  async update(_userId: string, id: string, _dto: UpdateWalletDto) {
    return { id };
  }

  async remove(_userId: string, id: string) {
    return { id };
  }
}
