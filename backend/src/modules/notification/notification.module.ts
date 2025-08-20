import { Module } from '@nestjs/common';
import { NotificationController } from './notification.controller';
import { EmailTemplateController } from './email-template.controller';
import { NotificationService } from './notification.service';
import { EmailTemplateService } from './email-template.service';
import { EmailService } from './email.service';
import { WhatsappService } from './whatsapp.service';
import { PrismaService } from '../../repositories/PrismaService';

@Module({
  controllers: [NotificationController, EmailTemplateController],
  providers: [
    NotificationService,
    EmailTemplateService,
    EmailService,
    WhatsappService,
    PrismaService,
  ],
  exports: [
    NotificationService,
    EmailTemplateService,
    EmailService,
    WhatsappService,
  ],
})
export class NotificationModule {}
