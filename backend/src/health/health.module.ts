import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { PrismaModule } from '../repositories/PrismaModule';

@Module({
  imports: [PrismaModule],
  controllers: [HealthController],
})
export class HealthModule {}
