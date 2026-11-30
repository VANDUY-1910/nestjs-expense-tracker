import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

export const USER_SAFE_SELECT = {
  id: true,
  email: true,
  fullName: true,
  avatarUrl: true,
  defaultCurrency: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: USER_SAFE_SELECT,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByEmailWithPassword(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        ...USER_SAFE_SELECT,
        passwordHash: true,
      },
    });
  }

  async createUser(data: {
    email: string;
    passwordHash: string;
    fullName?: string;
    defaultCurrency?: string;
  }) {
    return this.prisma.user.create({
      data,
      select: USER_SAFE_SELECT,
    });
  }

  async findMe(userId: string) {
    return this.findById(userId);
  }

  async updateMe(userId: string, dto: UpdateUserDto) {
    await this.findById(userId);

    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: USER_SAFE_SELECT,
    });
  }
}
