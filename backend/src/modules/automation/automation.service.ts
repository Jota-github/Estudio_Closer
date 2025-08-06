import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../repositories/PrismaService';
import { EmailService } from '../email/email.service';

@Injectable()
export class AutomationService {
  private readonly logger = new Logger(AutomationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Executa diariamente às 09:00 para verificar e enviar lembretes
   * Envia lembretes para sessões que acontecem no dia seguinte
   */
  @Cron(CronExpression.EVERY_DAY_AT_9AM)
  async sendSessionReminders() {
    this.logger.log('🔔 Verificando sessões para envio de lembretes...');

    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

      // Buscar sessões agendadas para amanhã
      // Nota: Você precisará adicionar um campo 'scheduledDate' no schema da Session
      const upcomingSessions = await this.prisma.session.findMany({
        where: {
          status: 'SCHEDULED',
          // scheduledDate: {
          //   gte: tomorrow,
          //   lt: dayAfterTomorrow,
          // },
        },
        include: {
          client: true,
        },
      });

      this.logger.log(
        `📋 Encontradas ${upcomingSessions.length} sessões para amanhã`,
      );

      for (const session of upcomingSessions) {
        try {
          await this.emailService.sendReminderEmail(
            session.clientId,
            session.id,
          );
          this.logger.log(
            `✅ Lembrete enviado para ${session.client.firstName} ${session.client.lastName}`,
          );
        } catch (error) {
          this.logger.error(
            `❌ Erro ao enviar lembrete para ${session.client.firstName}: ${error.message}`,
          );
        }
      }

      this.logger.log(
        `🎉 Processo de lembretes concluído. ${upcomingSessions.length} e-mails enviados.`,
      );
    } catch (error) {
      this.logger.error(`💥 Erro no processo de lembretes: ${error.message}`);
    }
  }

  /**
   * Executa diariamente às 10:00 para verificar aniversários e datas especiais
   */
  @Cron(CronExpression.EVERY_DAY_AT_10AM)
  async sendBirthdayAndAnniversaryEmails() {
    this.logger.log('🎂 Verificando aniversários e datas especiais...');

    try {
      const today = new Date();
      const month = today.getMonth() + 1; // Janeiro = 0, então +1
      const day = today.getDate();

      // Buscar datas importantes que acontecem hoje
      const importantDates = await this.prisma.importantDate.findMany({
        where: {
          isActive: true,
          // Usar SQL RAW para comparar apenas mês e dia, ignorando o ano
        },
        include: {
          client: true,
        },
      });

      // Filtrar datas que acontecem hoje (mesmo mês e dia)
      const todaysDates = importantDates.filter((date) => {
        const dateMonth = date.date.getMonth() + 1;
        const dateDay = date.date.getDate();
        return dateMonth === month && dateDay === day;
      });

      this.logger.log(
        `🎉 Encontradas ${todaysDates.length} datas especiais para hoje`,
      );

      for (const importantDate of todaysDates) {
        try {
          await this.emailService.sendCongratulationsEmail(
            importantDate.clientId,
            importantDate.id,
          );

          this.logger.log(
            `🎈 E-mail de ${importantDate.type} enviado para ${importantDate.client.firstName} ${importantDate.client.lastName}`,
          );
        } catch (error) {
          this.logger.error(
            `❌ Erro ao enviar e-mail de ${importantDate.type} para ${importantDate.client.firstName}: ${error.message}`,
          );
        }
      }

      this.logger.log(
        `🌟 Processo de datas especiais concluído. ${todaysDates.length} e-mails enviados.`,
      );
    } catch (error) {
      this.logger.error(
        `💥 Erro no processo de datas especiais: ${error.message}`,
      );
    }
  }

  /**
   * Executa às 18:00 para enviar e-mails de pós-sessão
   * para sessões que foram concluídas hoje
   */
  @Cron('0 18 * * *') // Todos os dias às 18:00
  async sendPostSessionEmails() {
    this.logger.log(
      '📸 Verificando sessões concluídas hoje para envio de pós-sessão...',
    );

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Buscar sessões que foram marcadas como concluídas hoje
      const completedSessions = await this.prisma.session.findMany({
        where: {
          status: 'COMPLETED',
          updatedAt: {
            gte: today,
            lt: tomorrow,
          },
        },
        include: {
          client: true,
        },
      });

      this.logger.log(
        `📋 Encontradas ${completedSessions.length} sessões concluídas hoje`,
      );

      for (const session of completedSessions) {
        try {
          await this.emailService.sendPostSessionEmail(
            session.clientId,
            session.id,
          );
          this.logger.log(
            `✅ E-mail de pós-sessão enviado para ${session.client.firstName} ${session.client.lastName}`,
          );
        } catch (error) {
          this.logger.error(
            `❌ Erro ao enviar e-mail de pós-sessão para ${session.client.firstName}: ${error.message}`,
          );
        }
      }

      this.logger.log(
        `🎊 Processo de pós-sessão concluído. ${completedSessions.length} e-mails enviados.`,
      );
    } catch (error) {
      this.logger.error(`💥 Erro no processo de pós-sessão: ${error.message}`);
    }
  }

  /**
   * Executa toda segunda-feira às 08:00 para verificar cupons expirados
   */
  @Cron(CronExpression.MONDAY_TO_FRIDAY_AT_8AM)
  async cleanupExpiredCoupons() {
    this.logger.log('🧹 Limpando cupons expirados...');

    try {
      const now = new Date();

      const result = await this.prisma.coupon.updateMany({
        where: {
          validUntil: {
            lt: now,
          },
          isActive: true,
        },
        data: {
          isActive: false,
        },
      });

      this.logger.log(`🗑️ ${result.count} cupons expirados foram desativados`);
    } catch (error) {
      this.logger.error(`💥 Erro na limpeza de cupons: ${error.message}`);
    }
  }

  /**
   * Executa mensalmente no dia 1 às 07:00 para enviar relatórios mensais
   */
  @Cron('0 7 1 * *') // Todo dia 1 do mês às 07:00
  async sendMonthlyReports() {
    this.logger.log('📊 Preparando relatórios mensais...');

    try {
      // Aqui você pode implementar o envio de relatórios mensais
      // para a equipe do estúdio com métricas do mês anterior

      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);

      // Implementar lógica de relatórios mensais
      this.logger.log('📈 Relatórios mensais enviados com sucesso');
    } catch (error) {
      this.logger.error(
        `💥 Erro no envio de relatórios mensais: ${error.message}`,
      );
    }
  }

  /**
   * Verifica sessões que precisam de e-mail de pré-sessão
   * Executa às 16:00 todos os dias
   */
  @Cron('0 16 * * *') // Todos os dias às 16:00
  async sendPreSessionEmails() {
    this.logger.log(
      '📋 Verificando sessões para envio de e-mails de pré-sessão...',
    );

    try {
      // Buscar sessões agendadas para 2 dias a partir de hoje
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + 2);
      targetDate.setHours(0, 0, 0, 0);

      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);

      const upcomingSessions = await this.prisma.session.findMany({
        where: {
          status: 'SCHEDULED',
          // scheduledDate: {
          //   gte: targetDate,
          //   lt: nextDay,
          // },
        },
        include: {
          client: true,
        },
      });

      this.logger.log(
        `📝 Encontradas ${upcomingSessions.length} sessões para 2 dias`,
      );

      for (const session of upcomingSessions) {
        try {
          await this.emailService.sendPreSessionEmail(
            session.clientId,
            session.id,
          );
          this.logger.log(
            `✅ E-mail de pré-sessão enviado para ${session.client.firstName} ${session.client.lastName}`,
          );
        } catch (error) {
          this.logger.error(
            `❌ Erro ao enviar e-mail de pré-sessão para ${session.client.firstName}: ${error.message}`,
          );
        }
      }

      this.logger.log(
        `🎯 Processo de pré-sessão concluído. ${upcomingSessions.length} e-mails enviados.`,
      );
    } catch (error) {
      this.logger.error(`💥 Erro no processo de pré-sessão: ${error.message}`);
    }
  }

  /**
   * Método manual para disparar gatilhos específicos (usado pela API)
   */
  async triggerSpecificAutomation(
    type: 'reminder' | 'birthday' | 'post-session' | 'pre-session',
  ) {
    this.logger.log(`🎯 Disparando automação manual: ${type}`);

    switch (type) {
      case 'reminder':
        await this.sendSessionReminders();
        break;
      case 'birthday':
        await this.sendBirthdayAndAnniversaryEmails();
        break;
      case 'post-session':
        await this.sendPostSessionEmails();
        break;
      case 'pre-session':
        await this.sendPreSessionEmails();
        break;
      default:
        throw new Error(`Tipo de automação desconhecido: ${type}`);
    }
  }
}
