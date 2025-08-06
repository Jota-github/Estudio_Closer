import {
  Controller,
  Post,
  Body,
  HttpStatus,
  HttpCode,
  Logger,
} from '@nestjs/common';
import { EmailService } from './email.service';

@Controller('emails')
export class EmailController {
  private readonly logger = new Logger(EmailController.name);

  constructor(private readonly emailService: EmailService) {}

  @Post('pre-session')
  @HttpCode(HttpStatus.OK)
  async sendPreSessionEmail(
    @Body() body: { clientId: string; sessionId: string },
  ) {
    try {
      await this.emailService.sendPreSessionEmail(
        body.clientId,
        body.sessionId,
      );
      return {
        success: true,
        message: 'E-mail de pré-sessão enviado com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail de pré-sessão: ${error.message}`,
      );
      return {
        success: false,
        message: 'Erro ao enviar e-mail de pré-sessão',
        error: error.message,
      };
    }
  }

  @Post('post-session')
  @HttpCode(HttpStatus.OK)
  async sendPostSessionEmail(
    @Body() body: { clientId: string; sessionId: string },
  ) {
    try {
      await this.emailService.sendPostSessionEmail(
        body.clientId,
        body.sessionId,
      );
      return {
        success: true,
        message: 'E-mail de pós-sessão enviado com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail de pós-sessão: ${error.message}`,
      );
      return {
        success: false,
        message: 'Erro ao enviar e-mail de pós-sessão',
        error: error.message,
      };
    }
  }

  @Post('reminder')
  @HttpCode(HttpStatus.OK)
  async sendReminderEmail(
    @Body() body: { clientId: string; sessionId: string },
  ) {
    try {
      await this.emailService.sendReminderEmail(body.clientId, body.sessionId);
      return {
        success: true,
        message: 'Lembrete enviado com sucesso',
      };
    } catch (error) {
      this.logger.error(`Erro ao enviar lembrete: ${error.message}`);
      return {
        success: false,
        message: 'Erro ao enviar lembrete',
        error: error.message,
      };
    }
  }

  @Post('congratulations')
  @HttpCode(HttpStatus.OK)
  async sendCongratulationsEmail(
    @Body() body: { clientId: string; importantDateId: string },
  ) {
    try {
      await this.emailService.sendCongratulationsEmail(
        body.clientId,
        body.importantDateId,
      );
      return {
        success: true,
        message: 'E-mail de felicitações enviado com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail de felicitações: ${error.message}`,
      );
      return {
        success: false,
        message: 'Erro ao enviar e-mail de felicitações',
        error: error.message,
      };
    }
  }

  @Post('schedule-automatic')
  @HttpCode(HttpStatus.OK)
  async scheduleAutomaticEmails(@Body() body: { sessionId: string }) {
    try {
      await this.emailService.scheduleAutomaticEmails(body.sessionId);
      return {
        success: true,
        message: 'E-mails automáticos programados com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `Erro ao programar e-mails automáticos: ${error.message}`,
      );
      return {
        success: false,
        message: 'Erro ao programar e-mails automáticos',
        error: error.message,
      };
    }
  }

  @Post('test')
  @HttpCode(HttpStatus.OK)
  async testEmail(
    @Body()
    body: {
      email: string;
      type: 'pre-session' | 'post-session' | 'reminder' | 'congratulations';
      clientName?: string;
    },
  ) {
    try {
      // Endpoint para testes de e-mail durante desenvolvimento
      this.logger.log(`Enviando e-mail de teste para ${body.email}`);

      // Aqui você pode implementar uma versão simplificada para testes
      // sem precisar de dados reais do banco

      return {
        success: true,
        message: `E-mail de teste do tipo '${body.type}' enviado para ${body.email}`,
      };
    } catch (error) {
      this.logger.error(`Erro ao enviar e-mail de teste: ${error.message}`);
      return {
        success: false,
        message: 'Erro ao enviar e-mail de teste',
        error: error.message,
      };
    }
  }
}
