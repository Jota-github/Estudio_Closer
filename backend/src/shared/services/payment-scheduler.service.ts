import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../repositories/PrismaService';

@Injectable()
export class PaymentSchedulerService {
  private readonly logger = new Logger(PaymentSchedulerService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Executa automaticamente todo dia 1º de cada mês às 9:00
   * Para processar pagamentos de cartão de crédito pendentes
   */
  @Cron('0 9 1 * *', {
    name: 'processMonthlyPayments',
    timeZone: 'America/Sao_Paulo',
  })
  async processMonthlyPayments() {
    this.logger.log('🔄 Iniciando processamento automático mensal de pagamentos...');
    
    try {
      const today = new Date();

      this.logger.log(`📅 Processando pagamentos com vencimento até: ${today.toLocaleDateString('pt-BR')}`);

      // Find pending credit card payments where dueDate has passed
      const pendingPayments = await this.prisma.payment.findMany({
        where: {
          method: 'CREDIT_CARD',
          status: 'PENDING',
          dueDate: {
            lte: today, // Pagamentos com vencimento até hoje
          },
        },
        include: {
          client: true,
          session: true,
        },
      });

      this.logger.log(`💳 Encontrados ${pendingPayments.length} pagamentos pendentes para processar`);

      if (pendingPayments.length === 0) {
        this.logger.log('✅ Nenhum pagamento pendente com vencimento até hoje');
        return { processed: 0, errors: 0, message: 'Nenhum pagamento para processar' };
      }

      const processedPayments = [];
      let errors = 0;

      for (const payment of pendingPayments) {
        try {
          // Update payment status to COMPLETED
          const updated = await this.prisma.payment.update({
            where: { id: payment.id },
            data: { 
              status: 'COMPLETED',
              updatedAt: new Date(),
            },
          });

          // Create notification
          await this.prisma.notification.create({
            data: {
              type: 'SYSTEM',
              status: 'SENT',
              subject: 'Parcela processada automaticamente',
              content: `Parcela ${payment.installmentNumber}/${payment.totalInstallments} no valor de R$ ${payment.amount.toFixed(2)} foi processada automaticamente no dia ${today.toLocaleDateString('pt-BR')}.`,
              clientId: payment.clientId,
              sessionId: payment.sessionId,
              scheduledAt: new Date(),
              sentAt: new Date(),
            },
          });

          processedPayments.push({
            id: payment.id,
            clientName: `${payment.client.firstName} ${payment.client.lastName}`,
            amount: payment.amount,
            installment: `${payment.installmentNumber}/${payment.totalInstallments}`,
            sessionType: payment.session?.serviceType || 'N/A',
          });

          this.logger.log(`✅ Processado: ${payment.client.firstName} ${payment.client.lastName} - Parcela ${payment.installmentNumber}/${payment.totalInstallments} - R$ ${payment.amount.toFixed(2)}`);

        } catch (paymentError) {
          errors++;
          this.logger.error(`❌ Erro ao processar pagamento ${payment.id}:`, paymentError);
          
          // Log error in notifications for manual review
          await this.prisma.notification.create({
            data: {
              type: 'SYSTEM',
              status: 'FAILED',
              subject: 'Erro no processamento automático',
              content: `Falha ao processar parcela ${payment.installmentNumber}/${payment.totalInstallments} do cliente ${payment.client.firstName} ${payment.client.lastName}. Erro: ${paymentError.message}`,
              clientId: payment.clientId,
              sessionId: payment.sessionId,
              scheduledAt: new Date(),
              sentAt: new Date(),
            },
          });
        }
      }

      // Summary
      this.logger.log(`📊 RESUMO: ${processedPayments.length} sucessos, ${errors} erros, R$ ${processedPayments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)} processados`);

      // Create summary notification for admin
      if (processedPayments.length > 0) {
        await this.prisma.notification.create({
          data: {
            type: 'SYSTEM',
            status: 'SENT',
            subject: 'Relatório de processamento mensal automático',
            content: `Processamento automático concluído em ${today.toLocaleDateString('pt-BR')}. ${processedPayments.length} pagamentos processados com sucesso, ${errors} erros. Total: R$ ${processedPayments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}.`,
            clientId: processedPayments[0]?.id || null,
            sessionId: null,
            scheduledAt: new Date(),
            sentAt: new Date(),
          },
        });
      }

      this.logger.log('🎉 Processamento automático mensal concluído com sucesso!');

      return {
        processed: processedPayments.length,
        errors,
        totalAmount: processedPayments.reduce((sum, p) => sum + p.amount, 0),
        details: processedPayments,
      };

    } catch (error) {
      this.logger.error('💥 Erro crítico no processamento automático mensal:', error);
      
      // Create error notification
      try {
        await this.prisma.notification.create({
          data: {
            type: 'SYSTEM',
            status: 'FAILED',
            subject: 'Falha crítica no processamento automático mensal',
            content: `Erro crítico durante o processamento automático mensal em ${new Date().toLocaleDateString('pt-BR')}: ${error.message}`,
            clientId: null,
            sessionId: null,
            scheduledAt: new Date(),
            sentAt: new Date(),
          },
        });
      } catch (notificationError) {
        this.logger.error('Erro ao criar notificação de erro:', notificationError);
      }
      
      throw error;
    }
  }

  /**
   * Executar manualmente o processamento (para testes ou processamento forçado)
   */
  async executeManualProcessing() {
    this.logger.log('🔧 Executando processamento manual...');
    return await this.processMonthlyPayments();
  }
}
