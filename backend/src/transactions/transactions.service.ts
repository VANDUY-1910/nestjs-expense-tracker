import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(_userId: string, _dto: CreateTransactionDto) {
    return { message: 'Create transaction skeleton' };
  }

  async findAll(_userId: string) {
    return [];
  }

  async findOne(_userId: string, id: string) {
    return { id };
  }

  async update(_userId: string, id: string, _dto: UpdateTransactionDto) {
    return { id };
  }

  async remove(_userId: string, id: string) {
    return { id };
  }
}
