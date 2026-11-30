import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findMe(userId: string) {
    // TODO: Implement get current user profile
    return { userId };
  }

  async updateMe(userId: string, _dto: UpdateUserDto) {
    // TODO: Implement update user profile
    return { userId };
  }
}
