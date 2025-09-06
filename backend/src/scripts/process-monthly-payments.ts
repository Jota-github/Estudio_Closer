#!/usr/bin/env node

/**
 * Script para processamento automático mensal de pagamentos de cartão de crédito
 * Este script deve ser executado uma vez por mês para processar as parcelas pendentes
 * 
 * Uso:
 * npm run process-monthly-payments
 * ou
 * node dist/scripts/process-monthly-payments.js
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function processMonthlyPayments() {
  try {
    console.log('🔄 Iniciando processamento mensal de pagamentos...');
    
    const today = new Date();

    console.log(`📅 Processando pagamentos com vencimento até: ${today.toLocaleDateString('pt-BR')}`);

    // Find pending credit card payments where dueDate has passed
    const pendingPayments = await prisma.payment.findMany({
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

    console.log(`💳 Encontrados ${pendingPayments.length} pagamentos pendentes para processar`);

    if (pendingPayments.length === 0) {
      console.log('✅ Nenhum pagamento pendente encontrado para este mês');
      return;
    }

    const processedPayments = [];
    let errors = 0;

    for (const payment of pendingPayments) {
      try {
        // Update payment status to COMPLETED
        const updated = await prisma.payment.update({
          where: { id: payment.id },
          data: { 
            status: 'COMPLETED',
            updatedAt: new Date(),
          },
        });

        // Create notification
        await prisma.notification.create({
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

        console.log(`✅ Processado: ${payment.client.firstName} ${payment.client.lastName} - Parcela ${payment.installmentNumber}/${payment.totalInstallments} - R$ ${payment.amount.toFixed(2)}`);

      } catch (paymentError) {
        errors++;
        console.error(`❌ Erro ao processar pagamento ${payment.id}:`, paymentError);
        
        // Log error in notifications for manual review
        await prisma.notification.create({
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
    console.log('\n📊 RESUMO DO PROCESSAMENTO:');
    console.log(`✅ Sucessos: ${processedPayments.length}`);
    console.log(`❌ Erros: ${errors}`);
    console.log(`💰 Total processado: R$ ${processedPayments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}`);

    if (processedPayments.length > 0) {
      console.log('\n📝 DETALHES DOS PAGAMENTOS PROCESSADOS:');
      processedPayments.forEach((payment, index) => {
        console.log(`${index + 1}. ${payment.clientName} - ${payment.installment} - R$ ${payment.amount.toFixed(2)} (${payment.sessionType})`);
      });
    }

    // Create summary notification for admin
    await prisma.notification.create({
      data: {
        type: 'SYSTEM',
        status: 'SENT',
        subject: 'Relatório de processamento mensal',
        content: `Processamento automático concluído em ${today.toLocaleDateString('pt-BR')}. ${processedPayments.length} pagamentos processados com sucesso, ${errors} erros. Total: R$ ${processedPayments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}.`,
        clientId: processedPayments[0]?.clientId || null, // Use first client or null
        sessionId: null,
        scheduledAt: new Date(),
        sentAt: new Date(),
      },
    });

    console.log('\n🎉 Processamento mensal concluído com sucesso!');

  } catch (error) {
    console.error('💥 Erro crítico no processamento mensal:', error);
    
    // Create error notification
    try {
      await prisma.notification.create({
        data: {
          type: 'SYSTEM',
          status: 'FAILED',
          subject: 'Falha crítica no processamento mensal',
          content: `Erro crítico durante o processamento automático mensal em ${new Date().toLocaleDateString('pt-BR')}: ${error.message}`,
          clientId: null,
          sessionId: null,
          scheduledAt: new Date(),
          sentAt: new Date(),
        },
      });
    } catch (notificationError) {
      console.error('Erro ao criar notificação de erro:', notificationError);
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Execute the script
if (require.main === module) {
  processMonthlyPayments()
    .then(() => {
      console.log('Script finalizado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Erro na execução do script:', error);
      process.exit(1);
    });
}

export { processMonthlyPayments };
