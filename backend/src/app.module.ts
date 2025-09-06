import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientModule } from './modules/client/client.module';
import { PaymentModule } from './modules/payment/payment.module';
import { SessionModule } from './modules/session/session.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { InvoiceModule } from './modules/invoice/invoice.module';
import { ReportModule } from './modules/report/report.module';
import { NotificationModule } from './modules/notification/notification.module';
import { EmailModule } from './modules/email/email.module';
import { AutomationModule } from './modules/automation/automation.module';
import { PrismaModule } from './repositories/PrismaModule';
import { HealthModule } from './health/health.module';
import { PaymentSchedulerService } from './shared/services/payment-scheduler.service';

@Module({
  imports: [
    ConfigModule.forRoot(),
    ScheduleModule.forRoot(),
    PrismaModule,
    ClientModule,
    PaymentModule,
    SessionModule,
    DashboardModule,
    InvoiceModule,
    ReportModule,
    NotificationModule,
    EmailModule,
    AutomationModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService, PaymentSchedulerService],
})
export class AppModule {}
