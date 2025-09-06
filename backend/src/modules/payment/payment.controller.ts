import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  HttpStatus,
  HttpCode,
  NotFoundException,
  Query,
  Patch,
} from '@nestjs/common';
import { PrismaService } from '../../repositories/PrismaService';

@Controller('payments')
export class PaymentController {
  constructor(private readonly prisma: PrismaService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPayment(
    @Body()
    createPaymentData: {
      amount: number;
      currency: string;
      status: string;
      method: string;
      dueDate?: string;
      installments?: number;
      clientId: string;
      sessionId?: string;
    },
  ) {
    try {
      // Validação básica
      if (
        !createPaymentData.amount ||
        !createPaymentData.currency ||
        !createPaymentData.status ||
        !createPaymentData.method ||
        !createPaymentData.clientId
      ) {
        throw new Error('Dados obrigatórios não fornecidos');
      }

      // Verificar se o cliente existe
      const client = await this.prisma.client.findUnique({
        where: { id: createPaymentData.clientId },
      });

      if (!client) {
        throw new Error(
          `Cliente com ID ${createPaymentData.clientId} não encontrado`,
        );
      }

      // Verificar se a sessão existe (se fornecida)
      if (createPaymentData.sessionId) {
        const session = await this.prisma.session.findUnique({
          where: { id: createPaymentData.sessionId },
        });

        if (!session) {
          throw new Error(
            `Sessão com ID ${createPaymentData.sessionId} não encontrada`,
          );
        }
      }

      const isCreditCard = createPaymentData.method === 'CREDIT_CARD';
      const installments = Number(createPaymentData.installments || 1);

      // Handle credit card installments: create parent payment and installments
      if (isCreditCard && installments > 1) {
        const createdPayments = [] as any[];
        const baseDate = new Date();

        // Calculate installment amount (divide total by number of installments)
        const installmentAmount =
          parseFloat(createPaymentData.amount.toString()) / installments;

        // Create parent payment record for tracking
        const parentPayment = await this.prisma.payment.create({
          data: {
            amount: parseFloat(createPaymentData.amount.toString()),
            currency: createPaymentData.currency,
            status: 'COMPLETED', // Parent payment for reference
            method: createPaymentData.method,
            clientId: createPaymentData.clientId,
            sessionId: createPaymentData.sessionId || null,
            totalInstallments: installments,
          },
        });

        // Create installment payments
        for (let i = 0; i < installments; i++) {
          const dueDate = new Date(baseDate);
          dueDate.setMonth(baseDate.getMonth() + i + 1); // Start from next month

          const isFirstInstallment = i === 0;
          const status = isFirstInstallment ? 'COMPLETED' : 'PENDING'; // First installment is already paid

          const installmentData: any = {
            amount: installmentAmount,
            currency: createPaymentData.currency,
            status,
            method: createPaymentData.method,
            clientId: createPaymentData.clientId,
            dueDate,
            installmentNumber: i + 1,
            totalInstallments: installments,
            parentPaymentId: parentPayment.id,
            isFirstInstallment,
          };

          if (createPaymentData.sessionId) {
            installmentData.sessionId = createPaymentData.sessionId;
          }

          const created = await this.prisma.payment.create({
            data: installmentData,
          });
          createdPayments.push(created);

          // Register notification for each installment
          const notificationContent = isFirstInstallment
            ? `Primeira parcela (${i + 1}/${installments}) no valor de R$ ${installmentAmount.toFixed(2)} processada com sucesso.`
            : `Parcela ${i + 1}/${installments} no valor de R$ ${installmentAmount.toFixed(2)} agendada para ${dueDate.toLocaleDateString('pt-BR')}.`;

          await this.prisma.notification.create({
            data: {
              type: 'SYSTEM',
              status: 'SENT',
              subject: isFirstInstallment
                ? 'Primeira parcela processada'
                : 'Parcela agendada',
              content: notificationContent,
              clientId: createPaymentData.clientId,
              sessionId: createPaymentData.sessionId || null,
              scheduledAt: new Date(),
              sentAt: new Date(),
            },
          });
        }

        return { parentPayment, installments: createdPayments };
      }

      // Single payment flow
      const paymentData: any = {
        amount: parseFloat(createPaymentData.amount.toString()),
        currency: createPaymentData.currency,
        status: isCreditCard ? 'COMPLETED' : createPaymentData.status, // Credit card is always completed
        method: createPaymentData.method,
        clientId: createPaymentData.clientId,
      };

      if (createPaymentData.dueDate) {
        paymentData.dueDate = new Date(createPaymentData.dueDate);
      } else if (isCreditCard) {
        // For credit card, set due date to next month
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        paymentData.dueDate = nextMonth;
      }

      if (createPaymentData.sessionId) {
        paymentData.sessionId = createPaymentData.sessionId;
      }

      const newPayment = await this.prisma.payment.create({
        data: paymentData,
        include: {
          client: true,
          session: true,
        },
      });

      // Notification for single credit card payment
      if (isCreditCard) {
        await this.prisma.notification.create({
          data: {
            type: 'SYSTEM',
            status: 'SENT',
            subject: 'Pagamento no cartão processado',
            content: `Pagamento no cartão no valor de R$ ${paymentData.amount.toFixed(2)} processado com sucesso.`,
            clientId: createPaymentData.clientId,
            sessionId: createPaymentData.sessionId || null,
            scheduledAt: new Date(),
            sentAt: new Date(),
          },
        });
      }

      if (newPayment.client) {
        return {
          ...newPayment,
          client: {
            ...newPayment.client,
            name: {
              firstName: newPayment.client.firstName,
              lastName: newPayment.client.lastName,
            },
            address: {
              street: newPayment.client.street,
              city: newPayment.client.city,
              state: newPayment.client.state,
              zipCode: newPayment.client.zipCode,
            },
          },
        };
      }

      return newPayment;
    } catch (error) {
      console.error('Erro ao criar pagamento:', error);
      throw error;
    }
  }

  @Get()
  async findAllPayments(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('method') method?: string,
  ) {
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (status) where.status = status;
    if (method) where.method = method;

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          client: true,
          session: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where }),
    ]);

    const transformedPayments = payments.map((payment) => {
      if (payment.client) {
        return {
          ...payment,
          client: {
            ...payment.client,
            name: {
              firstName: payment.client.firstName,
              lastName: payment.client.lastName,
            },
            address: {
              street: payment.client.street,
              city: payment.client.city,
              state: payment.client.state,
              zipCode: payment.client.zipCode,
            },
          },
        };
      }
      return payment;
    });

    return {
      payments: transformedPayments,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  @Get('credit-card')
  async getCreditCardPayments() {
    try {
      const payments = await this.prisma.payment.findMany({
        where: {
          method: 'CREDIT_CARD',
        },
        include: {
          client: true,
          session: true,
          parentPayment: true,
        },
        orderBy: [
          { parentPaymentId: 'asc' },
          { installmentNumber: 'asc' },
          { createdAt: 'desc' },
        ],
      });

      const transformedPayments = payments.map((payment) => {
        const clientName = payment.client
          ? `${payment.client.firstName} ${payment.client.lastName}`
          : 'Cliente não encontrado';

        return {
          ...payment,
          client: {
            ...payment.client,
            name: clientName,
          },
          installmentInfo: {
            current: payment.installmentNumber,
            total: payment.totalInstallments,
            isFirst: payment.installmentNumber === 1,
          },
        };
      });

      return transformedPayments;
    } catch (error) {
      console.error('Erro ao buscar pagamentos de cartão:', error);
      throw error;
    }
  }

  @Patch('credit-card/process-pending')
  async processPendingCreditCardPayments() {
    try {
      const today = new Date();
      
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
          parentPayment: true,
        },
      });

      console.log(`Encontrados ${pendingPayments.length} pagamentos pendentes com vencimento até ${today.toLocaleDateString('pt-BR')}`);

      const processedPayments = [];

      for (const payment of pendingPayments) {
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
            content: `Parcela ${payment.installmentNumber}/${payment.totalInstallments} no valor de R$ ${payment.amount.toFixed(2)} foi processada automaticamente.`,
            clientId: payment.clientId,
            sessionId: payment.sessionId,
            scheduledAt: new Date(),
            sentAt: new Date(),
          },
        });

        processedPayments.push(updated);
      }

      return {
        message: `${processedPayments.length} pagamentos processados com sucesso`,
        processedPayments: processedPayments.length,
        details: processedPayments.map((p) => ({
          id: p.id,
          clientId: p.clientId,
          amount: p.amount,
          installment: `${p.installmentNumber}/${p.totalInstallments}`,
        })),
      };
    } catch (error) {
      console.error('Erro ao processar pagamentos pendentes:', error);
      throw error;
    }
  }

  @Get(':id')
  async findPaymentById(@Param('id') id: string) {
    try {
      const payment = await this.prisma.payment.findUnique({
        where: { id },
        include: {
          client: true,
          session: true,
        },
      });

      if (!payment) {
        throw new Error('Pagamento não encontrado');
      }

      return {
        ...payment,
        client: payment.client
          ? {
              ...payment.client,
              name: {
                firstName: payment.client.firstName,
                lastName: payment.client.lastName,
              },
              address: {
                street: payment.client.street,
                city: payment.client.city,
                state: payment.client.state,
                zipCode: payment.client.zipCode,
              },
            }
          : null,
      };
    } catch (error) {
      throw new Error(`Erro ao buscar pagamento: ${error.message}`);
    }
  }

  @Patch(':id/status')
  async updatePaymentStatus(
    @Param('id') id: string,
    @Body() { status }: { status: string },
  ) {
    const updatedPayment = await this.prisma.payment.update({
      where: { id },
      data: { status },
      include: {
        client: true,
        session: true,
      },
    });

    if (updatedPayment.client) {
      return {
        ...updatedPayment,
        client: {
          ...updatedPayment.client,
          name: {
            firstName: updatedPayment.client.firstName,
            lastName: updatedPayment.client.lastName,
          },
          address: {
            street: updatedPayment.client.street,
            city: updatedPayment.client.city,
            state: updatedPayment.client.state,
            zipCode: updatedPayment.client.zipCode,
          },
        },
      };
    }

    return updatedPayment;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePayment(@Param('id') id: string) {
    return this.prisma.payment.delete({
      where: { id },
    });
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeAllPayments() {
    await this.prisma.payment.deleteMany();
    return { message: 'All payments deleted successfully' };
  }

  @Get('total-amount-pending')
  async getTotalAmountPending() {
    const result = await this.prisma.payment.aggregate({
      where: { status: 'PENDING' },
      _sum: { amount: true },
    });
    return { totalAmount: result._sum.amount || 0 };
  }

  @Get('total-amount-paid')
  async getTotalAmountPaid() {
    const result = await this.prisma.payment.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { amount: true },
    });
    return { totalAmount: result._sum.amount || 0 };
  }

  @Get('total-amount-cancelled')
  async getTotalAmountCancelled() {
    const result = await this.prisma.payment.aggregate({
      where: { status: 'CANCELLED' },
      _sum: { amount: true },
    });
    return { totalAmount: result._sum.amount || 0 };
  }

  @Get('total-amount-refunded')
  async getTotalAmountRefunded() {
    const result = await this.prisma.payment.aggregate({
      where: { status: 'REFUNDED' },
      _sum: { amount: true },
    });
    return { totalAmount: result._sum.amount || 0 };
  }
}
