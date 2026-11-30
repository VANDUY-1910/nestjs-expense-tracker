import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CategoryType } from '../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findFirst({
      where: {
        name: dto.name,
        type: dto.type,
        OR: [{ userId }, { isDefault: true, userId: null }],
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException(
        `Category "${dto.name}" (${dto.type}) already exists`,
      );
    }

    return this.prisma.category.create({
      data: {
        userId,
        name: dto.name,
        type: dto.type,
        icon: dto.icon,
        color: dto.color,
        isDefault: false,
      },
    });
  }

  async findAll(userId: string, type?: CategoryType) {
    return this.prisma.category.findMany({
      where: {
        ...(type ? { type } : {}),
        OR: [{ isDefault: true, userId: null }, { userId }],
      },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });
  }

  async findOne(userId: string, id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category "${id}" not found`);
    }

    const isReadable =
      (category.isDefault && category.userId === null) ||
      category.userId === userId;

    if (!isReadable) {
      throw new ForbiddenException(
        'You do not have permission to access this category',
      );
    }

    return category;
  }

  async update(userId: string, id: string, dto: UpdateCategoryDto) {
    const category = await this.findOwnedCustomCategory(userId, id);

    const targetName = dto.name ?? category.name;
    const targetType = dto.type ?? category.type;

    if (targetName !== category.name || targetType !== category.type) {
      const duplicate = await this.prisma.category.findFirst({
        where: {
          id: { not: category.id },
          name: targetName,
          type: targetType,
          OR: [{ userId }, { isDefault: true, userId: null }],
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new ConflictException(
          `Category "${targetName}" (${targetType}) already exists`,
        );
      }
    }

    return this.prisma.category.update({
      where: { id: category.id },
      data: dto,
    });
  }

  async remove(userId: string, id: string) {
    const category = await this.findOwnedCustomCategory(userId, id);

    await this.prisma.category.delete({
      where: { id: category.id },
    });

    return { deleted: true, id: category.id };
  }

  private async findOwnedCustomCategory(userId: string, id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category "${id}" not found`);
    }

    if (category.isDefault || category.userId !== userId) {
      throw new ForbiddenException(
        'You can only modify or delete your own custom categories',
      );
    }

    return category;
  }
}
