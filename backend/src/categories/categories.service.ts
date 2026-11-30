import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(_userId: string, _dto: CreateCategoryDto) {
    return { message: 'Create category skeleton' };
  }

  async findAll(_userId: string) {
    return [];
  }

  async findOne(_userId: string, id: string) {
    return { id };
  }

  async update(_userId: string, id: string, _dto: UpdateCategoryDto) {
    return { id };
  }

  async remove(_userId: string, id: string) {
    return { id };
  }
}
