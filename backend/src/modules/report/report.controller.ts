import {
  Controller,
  Post,
  Get,
  Query,
  Body,
  Res,
} from "@nestjs/common";
import { PrismaService } from '../../repositories/PrismaService';
import { Response } from 'express';

@Controller("reports")
export class ReportController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("revenue-by-month")
  async getRevenueByMonth(
    @Query('year') year?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const currentYear = year ? parseInt(year) : new Date().getFullYear();
    
    let dateFilter: any = {
      gte: new Date(`${currentYear}-01-01`),
      lte: new Date(`${currentYear}-12-31`)
    };

    if (startDate && endDate) {
      dateFilter = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    const payments = await this.prisma.payment.findMany({
      where: {
        status: 'COMPLETED',
        createdAt: dateFilter
      },
      select: {
        amount: true,
        createdAt: true
      }
    });

    // Agrupar por mês
    const monthlyData = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      monthName: new Date(2024, index).toLocaleDateString('pt-BR', { month: 'long' }),
      revenue: 0,
      count: 0
    }));

    payments.forEach(payment => {
      const month = payment.createdAt.getMonth();
      monthlyData[month].revenue += payment.amount;
      monthlyData[month].count += 1;
    });

    return monthlyData;
  }

  @Get("service-type-stats")
  async getServiceTypeStats() {
    const sessions = await this.prisma.session.findMany({
      include: {
        payment: true
      }
    });

    const serviceStats: Record<string, { count: number; revenue: number }> = {};

    sessions.forEach(session => {
      if (!serviceStats[session.serviceType]) {
        serviceStats[session.serviceType] = { count: 0, revenue: 0 };
      }
      serviceStats[session.serviceType].count += 1;
      if (session.payment?.status === 'COMPLETED') {
        serviceStats[session.serviceType].revenue += session.payment.amount;
      }
    });

    return Object.entries(serviceStats).map(([serviceType, stats]) => ({
      serviceType,
      count: stats.count,
      revenue: stats.revenue,
      averageValue: stats.count > 0 ? stats.revenue / stats.count : 0
    }));
  }

  @Get("top-clients")
  async getTopClients(@Query('limit') limit?: string) {
    const limitNum = parseInt(limit) || 10;

    const clients = await this.prisma.client.findMany({
      include: {
        sessions: {
          include: {
            payment: true
          }
        }
      }
    });

    const clientStats = clients.map(client => {
      const totalRevenue = client.sessions.reduce((sum, session) => {
        return sum + (session.payment?.amount || 0);
      }, 0);

      const completedSessions = client.sessions.filter(
        session => session.payment?.status === 'COMPLETED'
      ).length;

      return {
        id: client.id,
        name: `${client.firstName} ${client.lastName}`,
        email: client.email,
        phone: client.phone,
        totalSessions: client.sessions.length,
        completedSessions,
        totalRevenue,
        averageSessionValue: completedSessions > 0 ? totalRevenue / completedSessions : 0
      };
    });

    return clientStats
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, limitNum);
  }

  @Get("system-metrics")
  async getSystemMetrics() {
    const [
      totalClients,
      totalSessions,
      totalRevenue,
      pendingPayments,
      overduePayments,
      recentSessions
    ] = await Promise.all([
      this.prisma.client.count(),
      this.prisma.session.count(),
      this.prisma.payment.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { amount: true }
      }),
      this.prisma.payment.count({
        where: { status: 'PENDING' }
      }),
      this.prisma.payment.count({
        where: { 
          status: 'PENDING',
          dueDate: { lt: new Date() }
        }
      }),
      this.prisma.session.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // últimos 30 dias
          }
        }
      })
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
            lt: currentMonthStart
          }
        },
        _sum: { amount: true }
      }),
      this.prisma.payment.aggregate({
        where: {
          status: 'COMPLETED',
          createdAt: {
            gte: currentMonthStart
          }
        },
        _sum: { amount: true }
      })
    ]);

    const lastMonthTotal = lastMonthRevenue._sum.amount || 0;
    const currentMonthTotal = currentMonthRevenue._sum.amount || 0;
    const monthlyGrowth = lastMonthTotal > 0 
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
      averageSessionValue: totalSessions > 0 
        ? (totalRevenue._sum.amount || 0) / totalSessions 
        : 0
    };
  }

  @Post("export/pdf")
  async exportReportToPdf(
    @Body() { params }: { reportType: string; params: any },
    @Res() res: Response
  ) {
    // Buscar todos os dados relevantes com os parâmetros corretos
    const [
      revenueData,
      serviceTypeData,
      topClients,
      metrics
    ] = await Promise.all([
      this.getRevenueByMonth(params?.year?.toString(), params?.startDate, params?.endDate),
      this.getServiceTypeStats(),
      this.getTopClients('10'),
      this.getSystemMetrics()
    ]);

    // Montar texto estruturado com formatação melhorada
    const pdfContent = `RELATÓRIO GERAL - ESTÚDIO CLOSER
Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}

================================================================================
RECEITA POR MÊS (${params?.year || 'Ano Atual'})
================================================================================
${revenueData.map(item => `${item.monthName}: R$ ${item.revenue.toLocaleString('pt-BR')} (${item.count} sessões)`).join('\n')}

================================================================================
ESTATÍSTICAS DE SERVIÇOS
================================================================================
${serviceTypeData.map(item => `${item.serviceType}: ${item.count} sessões, R$ ${item.revenue.toLocaleString('pt-BR')}, Média: R$ ${item.averageValue.toLocaleString('pt-BR')}`).join('\n')}

================================================================================
TOP 10 CLIENTES
================================================================================
${topClients.map((client, index) => `${index + 1}. ${client.name} - ${client.totalSessions} sessões, R$ ${client.totalRevenue.toLocaleString('pt-BR')}`).join('\n')}

================================================================================
MÉTRICAS DO SISTEMA
================================================================================
Total de Clientes: ${metrics.totalClients}
Total de Sessões: ${metrics.totalSessions}
Receita Total: R$ ${metrics.totalRevenue.toLocaleString('pt-BR')}
Pagamentos Pendentes: ${metrics.pendingPayments}
Pagamentos em Atraso: ${metrics.overduePayments}
Sessões Recentes (30 dias): ${metrics.recentSessions}
Crescimento Mensal: ${metrics.monthlyGrowth}%
Valor Médio por Sessão: R$ ${metrics.averageSessionValue.toLocaleString('pt-BR')}
`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="relatorio-geral-${new Date().toISOString().split('T')[0]}.pdf"`);
    res.send(Buffer.from(pdfContent, 'utf-8'));
  }

  @Post("export/excel")
  async exportReportToExcel(
    @Body() { params }: { reportType: string; params: any },
    @Res() res: Response
  ) {
    // Buscar todos os dados relevantes com os parâmetros corretos
    const [
      revenueData,
      serviceTypeData,
      topClients,
      metrics
    ] = await Promise.all([
      this.getRevenueByMonth(params?.year?.toString(), params?.startDate, params?.endDate),
      this.getServiceTypeStats(),
      this.getTopClients('10'),
      this.getSystemMetrics()
    ]);

    // Montar CSVs separados com formatação melhorada
    function toCSV(arr: any[], columns: string[]): string {
      const header = columns.join(',');
      const rows = arr.map(obj => columns.map(col => {
        const value = obj[col] ?? '';
        // Escapar vírgulas e aspas no CSV
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(','));
      return [header, ...rows].join('\n');
    }

    const revenueCSV = toCSV(revenueData, ['month','monthName','revenue','count']);
    const serviceCSV = toCSV(serviceTypeData, ['serviceType','count','revenue','averageValue']);
    const clientsCSV = toCSV(topClients, ['name','email','phone','totalSessions','completedSessions','totalRevenue','averageSessionValue']);
    const metricsCSV = Object.entries(metrics).map(([k,v]) => `${k},${v}`).join('\n');

    const fullCSV = `RELATÓRIO GERAL - ESTÚDIO CLOSER
Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}

RECEITA POR MÊS (${params?.year || 'Ano Atual'})
${revenueCSV}

ESTATÍSTICAS DE SERVIÇOS
${serviceCSV}

TOP 10 CLIENTES
${clientsCSV}

MÉTRICAS DO SISTEMA
chave,valor
${metricsCSV}
`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="relatorio-geral-${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(Buffer.from(fullCSV, 'utf-8'));
  }
} 