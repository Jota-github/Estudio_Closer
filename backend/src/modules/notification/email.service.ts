import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Configure email transporter
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail(to: string, subject: string, content: string, html?: string) {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        text: content,
        html: html || content,
      };

      const result = await this.transporter.sendMail(mailOptions);
      return {
        success: true,
        messageId: result.messageId,
      };
    } catch (error) {
      console.error('Email sending failed:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async sendTemplateEmail(
    to: string,
    templateId: string,
    variables: Record<string, any>,
  ) {
    // This would integrate with EmailTemplateService
    // For now, we'll use a simple template system
    const template = this.getDefaultTemplate(templateId);

    if (!template) {
      throw new Error('Template not found');
    }

    let renderedContent = template.content;
    let renderedSubject = template.subject;

    // Replace variables
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      renderedContent = renderedContent.replace(regex, String(value));
      renderedSubject = renderedSubject.replace(regex, String(value));
    });

    return this.sendEmail(to, renderedSubject, renderedContent);
  }

  private getDefaultTemplate(templateId: string) {
    const templates = {
      'pre-session': {
        subject: 'Confirmação da Sessão - {{clientName}}',
        content: `
          Olá {{clientName}}!
          
          Confirmamos sua sessão fotográfica para {{sessionDate}} às {{sessionTime}}.
          
          Local: {{sessionLocation}}
          Tipo de Sessão: {{sessionType}}
          
          Lembre-se de:
          - Chegar 10 minutos antes
          - Trazer roupas extras se necessário
          - Confirmar presença 24h antes
          
          Em caso de dúvidas, entre em contato conosco.
          
          Atenciosamente,
          Equipe Closer
        `,
      },
      'post-session': {
        subject: 'Sessão Concluída - {{clientName}}',
        content: `
          Olá {{clientName}}!
          
          Sua sessão fotográfica foi concluída com sucesso!
          
          Em breve você receberá as fotos para seleção.
          Prazo estimado: {{deliveryTime}}
          
          Obrigado por escolher nossos serviços!
          
          Atenciosamente,
          Equipe Closer
        `,
      },
      reminder: {
        subject: 'Lembrete - Sessão Amanhã - {{clientName}}',
        content: `
          Olá {{clientName}}!
          
          Lembramos que você tem uma sessão fotográfica amanhã às {{sessionTime}}.
          
          Local: {{sessionLocation}}
          Tipo de Sessão: {{sessionType}}
          
          Confirme sua presença respondendo este email.
          
          Atenciosamente,
          Equipe Closer
        `,
      },
      congratulations: {
        subject: 'Parabéns! - {{clientName}}',
        content: `
          Olá {{clientName}}!
          
          Parabéns pelo seu {{occasion}}!
          
          Que este momento seja especial e repleto de alegria.
          
          Atenciosamente,
          Equipe Closer
        `,
      },
    };

    return templates[templateId];
  }

  async verifyConnection() {
    try {
      await this.transporter.verify();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}
