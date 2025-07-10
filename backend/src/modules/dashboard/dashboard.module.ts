import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { PostgresClientRepository } from '../../repositories/Postgres/PostgresClientRepository';
import { PostgresSessionRepository } from '../../repositories/Postgres/PostgresSessionRepository';
import { PrismaModule } from '../../repositories/PrismaModule';

@Module({
  imports: [PrismaModule],
  controllers: [DashboardController],
  providers: [
    DashboardService, 
    {
      provide: 'CLIENT_REPOSITORY',
      useClass: PostgresClientRepository,
    },
    {
      provide: 'SESSION_REPOSITORY',
      useClass: PostgresSessionRepository,
    },
  ],
})
export class DashboardModule {} 