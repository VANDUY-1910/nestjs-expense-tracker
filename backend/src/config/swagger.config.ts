import { registerAs } from '@nestjs/config';

export const swaggerConfig = registerAs('swagger', () => ({
  title: 'Personal Expense Management API',
  description: 'REST API quản lý chi tiêu cá nhân',
  version: '1.0.0',
  path: 'docs',
}));
