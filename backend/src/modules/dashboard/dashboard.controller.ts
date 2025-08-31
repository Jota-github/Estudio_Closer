import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../repositories/PrismaService';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('stats')
  async getDashboardStats() {
    const [
      totalClients,
      newClientsThisMonth,
      totalSessions,
      sessionsThisMonth,
      pendingSessions,
      completedSessions,
      cancelledSessions,
      refundedSessions,
      totalRevenue,
      pendingAmount,
      paymentStats,
    ] = await Promise.all([
      this.prisma.client.count(),
      this.getNewClientsThisMonth(),
      this.prisma.session.count(),
      this.getSessionsThisMonth(),
      this.prisma.session.count({ where: { status: 'PENDING' } }),
      this.prisma.session.count({ where: { status: 'COMPLETED' } }),
      this.prisma.session.count({ where: { status: 'CANCELLED' } }),
      this.prisma.session.count({ where: { status: 'REFUNDED' } }),
      this.getTotalRevenue(),
      this.getPendingAmount(),
      this.getPaymentStatsByMethod(),
    ]);

    const [deliveredPhotos, pendingPhotos] = await Promise.all([
      this.prisma.session.count({
        where: { photoDeliveryStatus: 'DELIVERED' },
      }),
      this.prisma.session.count({
        where: { photoDeliveryStatus: 'NOT_DELIVERED' },
      }),
    ]);

    return {
      totalClients,
      newClientsThisMonth,
      totalSessions,
      sessionsThisMonth,
      pendingSessions,
      completedSessions,
      cancelledSessions,
      refundedSessions,
      totalRevenue,
      pendingAmount,
      deliveredPhotos,
      pendingPhotos,
      paymentStats,
    };
  }

  @Get('recent-clients')
  async getRecentClients() {
    return this.prisma.client.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        sessions: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
        payments: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  @Get('pending-payments')
  async getPendingPayments() {
    return this.prisma.payment.findMany({
      where: {
        AND: [
          { status: 'PENDING' },
          { method: { not: 'CREDIT_CARD' } }, // Excluir pagamentos de cartão dos pendentes
        ],
      },
      include: {
        client: true,
        session: true,
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  @Get('upcoming-sessions')
  async getUpcomingSessions() {
    return this.prisma.session.findMany({
      where: {
        status: 'SCHEDULED',
      },
      include: {
        client: true,
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
  }

  private async getNewClientsThisMonth(): Promise<number> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    return this.prisma.client.count({
      where: {
        createdAt: { gte: startOfMonth },
      },
    });
  }

  private async getSessionsThisMonth(): Promise<number> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    return this.prisma.session.count({
      where: {
        createdAt: { gte: startOfMonth },
      },
    });
  }

  private async getTotalRevenue(): Promise<number> {
    const result = await this.prisma.payment.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { amount: true },
    });
    return result._sum.amount || 0;
  }

  private async getPendingAmount(): Promise<number> {
    const result = await this.prisma.payment.aggregate({
      where: {
        AND: [
          { status: 'PENDING' },
          { method: { not: 'CREDIT_CARD' } }, // Excluir cartão dos pendentes
        ],
      },
      _sum: { amount: true },
    });
    return result._sum.amount || 0;
  }

  private async getPaymentStatsByMethod() {
    const methods = ['PIX', 'CREDIT_CARD', 'CASH', 'BANK_TRANSFER'];
    const stats = {};

    for (const method of methods) {
      const [count, total] = await Promise.all([
        this.prisma.payment.count({
          where: {
            method,
            status: 'COMPLETED',
          },
        }),
        this.prisma.payment.aggregate({
          where: {
            method,
            status: 'COMPLETED',
          },
          _sum: { amount: true },
        }),
      ]);

      stats[method] = {
        count,
        total: total._sum.amount || 0,
      };
    }

    return stats;
  }
}
