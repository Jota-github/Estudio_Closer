import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from '../../repositories/PrismaService';
import { ReportService } from './report.service';

@Controller('reports')
export class ReportController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reportService: ReportService,
  ) {}

  @Get('test')
  async test() {
    return { message: 'Report controller is working!' };
  }

  @Get('revenue-by-month')
  async getRevenueByMonth(
    @Query('year') year?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    let dateFilter: any = {
      gte: new Date(`${currentYear}-01-01`),
      lte: new Date(`${currentYear}-12-31`),
    };

    if (startDate && endDate) {
      dateFilter = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const payments = await this.prisma.payment.findMany({
      where: {
        status: 'COMPLETED',
        createdAt: dateFilter,
      },
      select: {
        amount: true,
        createdAt: true,
      },
    });

    // Agrupar por mês
    const monthNames = [
      'janeiro',
      'fevereiro',
      'março',
      'abril',
      'maio',
      'junho',
      'julho',
      'agosto',
      'setembro',
      'outubro',
      'novembro',
      'dezembro',
    ];

    const monthlyData = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      monthName: monthNames[index],
      revenue: 0,
      count: 0,
    }));

    payments.forEach((payment) => {
      const month = payment.createdAt.getMonth();
      monthlyData[month].revenue += payment.amount;
      monthlyData[month].count += 1;
    });

    return monthlyData;
  }

  @Get('payments-by-method')
  async getPaymentsByMethod(
    @Query('year') year?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('status') status?: string,
  ) {
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    let dateFilter: any = {
      gte: new Date(`${currentYear}-01-01`),
      lte: new Date(`${currentYear}-12-31`),
    };

    if (startDate && endDate) {
      dateFilter = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const where: any = {
      createdAt: dateFilter,
    };

    if (status) {
      where.status = status;
    }

    const results = await this.prisma.payment.groupBy({
      by: ['method'],
      where,
      _count: { _all: true },
      _sum: { amount: true },
    });

    return results.map((result) => ({
      method: result.method,
      count: result._count._all,
      amount: result._sum.amount || 0,
    }));
  }

  @Get('monthly-service-distribution')
  async getMonthlyServiceDistribution(@Query('year') year?: string) {
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    console.log('Buscando dados para ano:', currentYear);

    const sessions = await this.prisma.session.findMany({
      where: {
        payments: {
          some: {
            status: 'COMPLETED',
            createdAt: {
              gte: new Date(`${currentYear}-01-01`),
              lte: new Date(`${currentYear}-12-31`),
            },
          },
        },
      },
      include: {
        payments: true,
      },
    });

    console.log('Sessões encontradas:', sessions.length);

    // Criar estrutura de dados mensais
    const monthNames = [
      'janeiro',
      'fevereiro',
      'março',
      'abril',
      'maio',
      'junho',
      'julho',
      'agosto',
      'setembro',
      'outubro',
      'novembro',
      'dezembro',
    ];

    const monthlyData = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      monthName: monthNames[index],
      serviceTypes: [] as Array<{
        serviceType: string;
        revenue: number;
        count: number;
        proportion: number;
      }>,
    }));

    // Agrupar sessões por mês e tipo de serviço
    const monthlyServiceStats: Record<
      number,
      Record<string, { revenue: number; count: number }>
    > = {};

    sessions.forEach((session) => {
      // Processar todos os pagamentos completos da sessão
      const completedPayments = session.payments.filter(
        (p) => p.status === 'COMPLETED',
      );

      completedPayments.forEach((payment) => {
        const month = payment.createdAt.getMonth();
        const serviceType = session.serviceType;

        if (!monthlyServiceStats[month]) {
          monthlyServiceStats[month] = {};
        }

        if (!monthlyServiceStats[month][serviceType]) {
          monthlyServiceStats[month][serviceType] = { revenue: 0, count: 0 };
        }

        monthlyServiceStats[month][serviceType].revenue += payment.amount;
        monthlyServiceStats[month][serviceType].count += 1;
      });
    });

    // Calcular proporções e popular monthlyData
    monthlyData.forEach((monthData, monthIndex) => {
      const monthStats = monthlyServiceStats[monthIndex] || {};
      const totalRevenue = Object.values(monthStats).reduce(
        (sum, stats) => sum + stats.revenue,
        0,
      );

      monthData.serviceTypes = Object.entries(monthStats).map(
        ([serviceType, stats]) => ({
          serviceType,
          revenue: stats.revenue,
          count: stats.count,
          proportion:
            totalRevenue > 0 ? (stats.revenue / totalRevenue) * 100 : 0,
        }),
      );
    });

    console.log('Dados finais retornados:', monthlyData);
    return monthlyData;
  }

  @Get('service-type-stats')
  async getServiceTypeStats() {
    const sessions = await this.prisma.session.findMany({
      include: {
        payments: true,
      },
    });

    const serviceStats: Record<string, { count: number; revenue: number }> = {};

    sessions.forEach((session) => {
      if (!serviceStats[session.serviceType]) {
        serviceStats[session.serviceType] = { count: 0, revenue: 0 };
      }
      serviceStats[session.serviceType].count += 1;

      // Somar receita de todos os pagamentos completos
      const completedPayments = session.payments.filter(
        (p) => p.status === 'COMPLETED',
      );
      const totalRevenue = completedPayments.reduce(
        (sum, payment) => sum + payment.amount,
        0,
      );
      serviceStats[session.serviceType].revenue += totalRevenue;
    });

    return Object.entries(serviceStats).map(([serviceType, stats]) => ({
      serviceType,
      count: stats.count,
      revenue: stats.revenue,
      averageValue: stats.count > 0 ? stats.revenue / stats.count : 0,
    }));
  }

  @Get('top-clients')
  async getTopClients(@Query('limit') limit?: string) {
    const limitNum = parseInt(limit) || 10;

    const clients = await this.prisma.client.findMany({
      include: {
        sessions: {
          include: {
            payments: true,
          },
        },
      },
    });

    const clientStats = clients.map((client) => {
      const totalRevenue = client.sessions.reduce((sum, session) => {
        const completedPayments = session.payments.filter(
          (p) => p.status === 'COMPLETED',
        );
        return (
          sum +
          completedPayments.reduce(
            (paymentSum, payment) => paymentSum + payment.amount,
            0,
          )
        );
      }, 0);

      const completedSessions = client.sessions.filter((session) =>
        session.payments.some((payment) => payment.status === 'COMPLETED'),
      ).length;

      return {
        id: client.id,
        name: `${client.firstName} ${client.lastName}`,
        email: client.email,
        phone: client.phone,
        totalSessions: client.sessions.length,
        completedSessions,
        totalRevenue,
        averageSessionValue:
          completedSessions > 0 ? totalRevenue / completedSessions : 0,
      };
    });

    return clientStats
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, limitNum);
  }

  @Get('system-metrics')
  async getSystemMetrics() {
    const [
      totalClients,
      totalSessions,
      totalRevenue,
      pendingPayments,
      overduePayments,
      recentSessions,
    ] = await Promise.all([
      this.prisma.client.count(),
      this.prisma.session.count(),
      this.prisma.payment.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { amount: true },
      }),
      this.prisma.payment.count({
        where: { status: 'PENDING' },
      }),
      this.prisma.payment.count({
        where: {
          status: 'PENDING',
          dueDate: { lt: new Date() },
        },
      }),
      this.prisma.session.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // últimos 30 dias
          },
        },
      }),
    ]);

    // Crescimento mensal
    const lastMonthStart = new Date();
    lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
    lastMonthStart.setDate(1);

    const currentMonthStart = new Date();
    currentMonthStart.setDate(1);

    const [lastMonthRevenue, currentMonthRevenue] = await Promise.all([
      this.prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: {
            gte: lastMonthStart,
            lt: currentMonthStart,
          },
        },
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: {
            gte: currentMonthStart,
          },
        },
        _sum: { amount: true },
      }),
    ]);

    const lastMonthTotal = lastMonthRevenue._sum.amount || 0;
    const currentMonthTotal = currentMonthRevenue._sum.amount || 0;
    const monthlyGrowth =
      lastMonthTotal > 0
        ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
        : 0;

    return {
      totalClients,
      totalSessions,
      totalRevenue: totalRevenue._sum.amount || 0,
      pendingPayments,
      overduePayments,
      recentSessions,
      monthlyGrowth: Number(monthlyGrowth.toFixed(2)),
      averageSessionValue:
        totalSessions > 0 ? (totalRevenue._sum.amount || 0) / totalSessions : 0,
    };
  }

  @Get('resumo')
  async getResumoGeral() {
    try {
      // Buscar todos os dados relevantes
      const [revenueData, serviceTypeData, topClients, metrics] =
        await Promise.all([
          this.getRevenueByMonth(),
          this.getServiceTypeStats(),
          this.getTopClients('5'),
          this.getSystemMetrics(),
        ]);

      // Calcular receita total do ano atual
      const receitaTotalAno = revenueData.reduce(
        (total, item) => total + item.revenue,
        0,
      );

      // Encontrar mês com maior receita
      const mesMaiorReceita = revenueData.reduce(
        (max, item) => (item.revenue > max.revenue ? item : max),
        revenueData[0],
      );

      // Encontrar serviço mais popular
      const servicoMaisPopular = serviceTypeData.reduce(
        (max, item) => (item.count > max.count ? item : max),
        serviceTypeData[0],
      );

      // Gerar texto descritivo
      const resumo = `RELATÓRIO GERAL - ESTÚDIO CLOSER

📊 RESUMO EXECUTIVO
O Estúdio Closer possui atualmente ${metrics.totalClients} clientes cadastrados e realizou ${metrics.totalSessions} sessões fotográficas.

💰 PERFORMANCE FINANCEIRA
• Receita total: R$ ${metrics.totalRevenue.toLocaleString('pt-BR')}
• Receita do ano atual: R$ ${receitaTotalAno.toLocaleString('pt-BR')}
• Valor médio por sessão: R$ ${metrics.averageSessionValue.toLocaleString('pt-BR')}
• Crescimento mensal: ${metrics.monthlyGrowth}%

📅 ATIVIDADE RECENTE
• Sessões nos últimos 30 dias: ${metrics.recentSessions}
• Mês com maior receita: ${mesMaiorReceita.monthName} (R$ ${mesMaiorReceita.revenue.toLocaleString('pt-BR')})
• Serviço mais popular: ${servicoMaisPopular.serviceType} (${servicoMaisPopular.count} sessões)

⚠️ ATENÇÃO NECESSÁRIA
• Pagamentos pendentes: ${metrics.pendingPayments}
• Pagamentos em atraso: ${metrics.overduePayments}

📸 SERVIÇOS REALIZADOS
${serviceTypeData
  .map(
    (service) =>
      `• ${service.serviceType}: ${service.count} sessões, R$ ${service.revenue.toLocaleString('pt-BR')}`,
  )
  .join('\n')}

      `;

      const now = new Date();
      const dataBr = now.toLocaleDateString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
      });
      const horaBr = now.toLocaleTimeString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
      });

      const resumoComData = `${resumo}\n\nGerado em: ${dataBr} às ${horaBr}`;

      return {
        resumo: resumoComData,
        dados: {
          receitaTotal: metrics.totalRevenue,
          totalClientes: metrics.totalClients,
          totalSessoes: metrics.totalSessions,
          pagamentosPendentes: metrics.pendingPayments,
          pagamentosAtraso: metrics.overduePayments,
          crescimentoMensal: metrics.monthlyGrowth,
        },
      };
    } catch (error) {
      console.error('Erro ao gerar resumo:', error);
      throw error;
    }
  }
}
