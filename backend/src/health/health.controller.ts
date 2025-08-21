import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../repositories/PrismaService';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getHealth() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok' };
    } catch (e) {
      return { status: 'degraded', error: (e as Error).message };
    }
  }
}
