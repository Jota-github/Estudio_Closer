import {
  Controller,
  Post,
  Body,
  HttpStatus,
  HttpCode,
  Logger,
} from '@nestjs/common';
import { AutomationService } from './automation.service';

@Controller('automation')
export class AutomationController {
  private readonly logger = new Logger(AutomationController.name);

  constructor(private readonly automationService: AutomationService) {}

  @Post('trigger')
  @HttpCode(HttpStatus.OK)
  async triggerAutomation(
    @Body()
    body: {
      type: 'reminder' | 'birthday' | 'post-session' | 'pre-session';
    },
  ) {
    try {
      await this.automationService.triggerSpecificAutomation(body.type);
      return {
        success: true,
        message: `Automação '${body.type}' executada com sucesso`,
      };
    } catch (error) {
      this.logger.error(
        `Erro ao executar automação ${body.type}: ${error.message}`,
      );
      return {
        success: false,
        message: `Erro ao executar automação '${body.type}'`,
        error: error.message,
      };
    }
  }

  @Post('send-reminders')
  @HttpCode(HttpStatus.OK)
  async sendReminders() {
    try {
      await this.automationService.sendSessionReminders();
      return {
        success: true,
        message: 'Lembretes enviados com sucesso',
      };
    } catch (error) {
      this.logger.error(`Erro ao enviar lembretes: ${error.message}`);
      return {
        success: false,
        message: 'Erro ao enviar lembretes',
        error: error.message,
      };
    }
  }

  @Post('send-birthday-emails')
  @HttpCode(HttpStatus.OK)
  async sendBirthdayEmails() {
    try {
      await this.automationService.sendBirthdayAndAnniversaryEmails();
      return {
        success: true,
        message: 'E-mails de aniversário enviados com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mails de aniversário: ${error.message}`,
      );
      return {
        success: false,
        message: 'Erro ao enviar e-mails de aniversário',
        error: error.message,
      };
    }
  }

  @Post('cleanup-coupons')
  @HttpCode(HttpStatus.OK)
  async cleanupCoupons() {
    try {
      await this.automationService.cleanupExpiredCoupons();
      return {
        success: true,
        message: 'Limpeza de cupons executada com sucesso',
      };
    } catch (error) {
      this.logger.error(`Erro na limpeza de cupons: ${error.message}`);
      return {
        success: false,
        message: 'Erro na limpeza de cupons',
        error: error.message,
      };
    }
  }
}
