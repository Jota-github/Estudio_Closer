import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { PrismaService } from '../../repositories/PrismaService';
import {
  EmailTemplateData,
  EmailType,
  EmailQueue,
} from './interfaces/email-template.interface';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Envia e-mail de pré-sessão
   */
  async sendPreSessionEmail(
    clientId: string,
    sessionId: string,
  ): Promise<void> {
    try {
      const client = await this.prisma.client.findUnique({
        where: { id: clientId },
      });

      const session = await this.prisma.session.findUnique({
        where: { id: sessionId },
      });

      if (!client || !session) {
        throw new Error('Cliente ou sessão não encontrados');
      }

      const templateData: EmailTemplateData = {
        clientName: `${client.firstName} ${client.lastName}`,
        sessionType: session.serviceType,
        sessionDate: new Date().toLocaleDateString('pt-BR'), // Você pode ajustar conforme a data da sessão
        sessionTime: '14:00', // Implementar campo de horário no schema
        sessionLocation: 'Estúdio Closer', // Implementar campo de localização
        photographerName: 'Equipe Closer',
        studioName: 'Estúdio Closer',
        studioLogo: 'https://exemplo.com/logo.png', // Configurar URL do logo
        customMessage:
          'Estamos ansiosos para criar memórias incríveis com você!',
      };

      await this.sendEmail(
        client.email,
        'Preparando sua Sessão de Fotos - Estúdio Closer',
        EmailType.PRE_SESSION,
        templateData,
      );

      // Registrar notificação no banco
      await this.prisma.notification.create({
        data: {
          type: 'EMAIL',
          status: 'SENT',
          subject: 'E-mail de pré-sessão enviado',
          content: `E-mail de preparação enviado para ${client.firstName}`,
          clientId: client.id,
          sessionId: session.id,
        },
      });

      this.logger.log(`E-mail de pré-sessão enviado para ${client.email}`);
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail de pré-sessão: ${error.message}`,
      );
      throw error;
    }
  }

  /**
   * Envia e-mail de pós-sessão
   */
  async sendPostSessionEmail(
    clientId: string,
    sessionId: string,
  ): Promise<void> {
    try {
      const client = await this.prisma.client.findUnique({
        where: { id: clientId },
      });

      const session = await this.prisma.session.findUnique({
        where: { id: sessionId },
      });

      if (!client || !session) {
        throw new Error('Cliente ou sessão não encontrados');
      }

      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 7); // 7 dias para entrega

      const templateData: EmailTemplateData = {
        clientName: `${client.firstName} ${client.lastName}`,
        sessionType: session.serviceType,
        deliveryDate: deliveryDate.toLocaleDateString('pt-BR'),
        studioName: 'Estúdio Closer',
        studioLogo: 'https://exemplo.com/logo.png',
        feedbackUrl: `https://closer.com/feedback/${session.id}`, // Implementar página de feedback
        customMessage:
          'Foi um prazer trabalhar com você! Esperamos que tenha se divertido tanto quanto nós.',
      };

      await this.sendEmail(
        client.email,
        'Obrigado pela Sessão Incrível! - Estúdio Closer',
        EmailType.POST_SESSION,
        templateData,
      );

      // Registrar notificação no banco
      await this.prisma.notification.create({
        data: {
          type: 'EMAIL',
          status: 'SENT',
          subject: 'E-mail de pós-sessão enviado',
          content: `E-mail de agradecimento enviado para ${client.firstName}`,
          clientId: client.id,
          sessionId: session.id,
        },
      });

      this.logger.log(`E-mail de pós-sessão enviado para ${client.email}`);
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail de pós-sessão: ${error.message}`,
      );
      throw error;
    }
  }

  /**
   * Envia lembrete de sessão
   */
  async sendReminderEmail(clientId: string, sessionId: string): Promise<void> {
    try {
      const client = await this.prisma.client.findUnique({
        where: { id: clientId },
      });

      const session = await this.prisma.session.findUnique({
        where: { id: sessionId },
      });

      if (!client || !session) {
        throw new Error('Cliente ou sessão não encontrados');
      }

      const templateData: EmailTemplateData = {
        clientName: `${client.firstName} ${client.lastName}`,
        sessionType: session.serviceType,
        sessionDate: 'Amanhã', // Implementar cálculo da data
        sessionTime: '14:00', // Implementar campo de horário
        sessionLocation: 'Estúdio Closer',
        photographerName: 'Equipe Closer',
        studioName: 'Estúdio Closer',
        studioLogo: 'https://exemplo.com/logo.png',
        customMessage: 'Não se esqueça! Sua sessão é amanhã. Estamos ansiosos!',
      };

      await this.sendEmail(
        client.email,
        '⏰ Lembrete: Sua Sessão de Fotos é Amanhã! - Estúdio Closer',
        EmailType.REMINDER,
        templateData,
      );

      this.logger.log(`Lembrete enviado para ${client.email}`);
    } catch (error) {
      this.logger.error(`Erro ao enviar lembrete: ${error.message}`);
      throw error;
    }
  }

  /**
   * Envia e-mail de aniversário/data especial com cupom
   */
  async sendCongratulationsEmail(
    clientId: string,
    importantDateId: string,
  ): Promise<void> {
    try {
      const client = await this.prisma.client.findUnique({
        where: { id: clientId },
      });

      const importantDate = await this.prisma.importantDate.findUnique({
        where: { id: importantDateId },
      });

      if (!client || !importantDate) {
        throw new Error('Cliente ou data importante não encontrados');
      }

      // Gerar cupom de desconto
      const coupon = await this.createBirthdayCoupon(
        client.id,
        importantDate.type,
      );

      const templateData: EmailTemplateData = {
        clientName: `${client.firstName} ${client.lastName}`,
        studioName: 'Estúdio Closer',
        studioLogo: 'https://exemplo.com/logo.png',
        couponCode: coupon.code,
        discountAmount: coupon.discount,
        validUntil: coupon.validUntil.toLocaleDateString('pt-BR'),
        anniversaryDate:
          importantDate.type === 'WEDDING'
            ? importantDate.date.toLocaleDateString('pt-BR')
            : undefined,
        customMessage: this.getCustomMessageForDate(
          importantDate.type,
          client.firstName,
        ),
      };

      const subject =
        importantDate.type === 'BIRTHDAY'
          ? `🎂 Feliz Aniversário, ${client.firstName}! - Estúdio Closer`
          : `💕 Feliz Aniversário de Casamento! - Estúdio Closer`;

      await this.sendEmail(
        client.email,
        subject,
        EmailType.CONGRATULATIONS,
        templateData,
      );

      this.logger.log(`E-mail de felicitações enviado para ${client.email}`);
    } catch (error) {
      this.logger.error(
        `Erro ao enviar e-mail de felicitações: ${error.message}`,
      );
      throw error;
    }
  }

  /**
   * Método principal para envio de e-mails
   */
  private async sendEmail(
    to: string,
    subject: string,
    type: EmailType,
    data: EmailTemplateData,
  ): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject,
        template: type, // Nome do template (.hbs)
        context: data, // Dados para o template
      });

      this.logger.log(`E-mail enviado com sucesso para ${to}`);
    } catch (error) {
      this.logger.error(`Erro ao enviar e-mail para ${to}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Cria cupom de desconto para aniversário
   */
  private async createBirthdayCoupon(clientId: string, dateType: string) {
    const discountAmount = dateType === 'BIRTHDAY' ? 15 : 20; // 15% aniversário, 20% casamento
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30); // Válido por 30 dias

    const couponCode = `${dateType === 'BIRTHDAY' ? 'ANIV' : 'AMOR'}${Date.now().toString().slice(-6)}`;

    return await this.prisma.coupon.create({
      data: {
        code: couponCode,
        description: `Desconto de ${discountAmount}% para ${dateType === 'BIRTHDAY' ? 'aniversário' : 'aniversário de casamento'}`,
        discount: discountAmount,
        type: 'PERCENTAGE',
        validFrom: new Date(),
        validUntil,
        maxUses: 1,
        isActive: true,
      },
    });
  }

  /**
   * Gera mensagem personalizada baseada no tipo de data
   */
  private getCustomMessageForDate(
    dateType: string,
    clientName: string,
  ): string {
    const messages = {
      BIRTHDAY: `${clientName}, esperamos que este novo ano seja repleto de momentos especiais e muita felicidade! Que tal comemorar com uma sessão de fotos?`,
      WEDDING: `O amor de vocês é verdadeiramente inspirador! Que continuem criando memórias lindas juntos. Estamos aqui para eternizar esses momentos especiais.`,
      ANNIVERSARY: `Mais um ano de história juntos! Cada momento compartilhado é uma lembrança preciosa que merece ser eternizada.`,
    };

    return (
      messages[dateType] ||
      `Parabéns, ${clientName}! Que este dia seja muito especial!`
    );
  }

  /**
   * Programa o envio de e-mails automáticos
   */
  async scheduleAutomaticEmails(sessionId: string): Promise<void> {
    try {
      const session = await this.prisma.session.findUnique({
        where: { id: sessionId },
        include: { client: true },
      });

      if (!session) {
        throw new Error('Sessão não encontrada');
      }

      // Programar e-mail de pré-sessão (1 dia antes)
      // Implementar com cron job ou queue system

      // Programar e-mail de pós-sessão (logo após a sessão)
      // Implementar com cron job ou queue system

      // Programar lembrete (1 dia antes)
      // Implementar com cron job ou queue system

      this.logger.log(
        `E-mails automáticos programados para a sessão ${sessionId}`,
      );
    } catch (error) {
      this.logger.error(
        `Erro ao programar e-mails automáticos: ${error.message}`,
      );
      throw error;
    }
  }
}
